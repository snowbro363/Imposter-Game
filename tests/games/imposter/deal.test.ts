import { describe, expect, test } from 'vitest'
import { categories } from '../../../src/content/words'
import {
  dealRound, defaults, emptyHistory, hintFor, historyKey, wordId, wordPool, type History,
} from '../../../src/games/imposter/logic/reducer'
import type { Deal, Settings } from '../../../src/games/imposter/logic/types'
import { dealWithHistory, loadRecentImposters } from '../../../src/games/imposter/useImposter'
import { clearHistory, readHistory } from '../../../src/shared/lib/bag'
import { seeded } from '../../../src/shared/lib/rng'

const names = (size: number) => Array.from({ length: size }, (_, i) => 'Player ' + i)

/** Deal `rounds` rounds in a row, carrying history and the previous deal like the app does. */
function play(settings: Settings, rounds: number, seed: number) {
  const random = seeded(seed)
  let history: History = emptyHistory
  let previous: Deal | undefined
  const deals: Deal[] = []
  for (let i = 0; i < rounds; i++) {
    const result = dealRound(settings, history, previous, random)
    history = result
    previous = result.deal
    deals.push(result.deal)
  }
  return { deals, history }
}

describe('fair imposters', () => {
  test.each([
    [6, 1],
    [9, 2],
  ])('over 10,000 deals with %i players and %i imposters nobody exceeds 1.5× their share and an imposter never starts',
    (size, count) => {
      const settings = { ...defaults, names: names(size), categories: ['animals'] }
      const { deals } = play(settings, 10_000, 2026 + size)
      const times = Array.from({ length: size }, () => 0)
      for (const deal of deals) {
        expect(deal.spies).toHaveLength(count)
        expect(deal.spies).not.toContain(deal.order[0])
        expect([...deal.order].sort((a, b) => a - b)).toEqual(times.map((_, i) => i))
        for (const id of deal.spies) times[id]!++
      }
      const fair = 10_000 * count / size
      expect(Math.max(...times)).toBeLessThanOrEqual(1.5 * fair)
      expect(Math.min(...times)).toBeGreaterThanOrEqual(fair / 1.5)
    })

  test('players who were imposter recently are less likely, matched by trimmed lowercase name', () => {
    const settings = { ...defaults, names: ['  Ana ', 'Ben', 'Cy', 'Dee'], categories: ['food'] }
    // Ana was imposter in each of the last 4 rounds (the window for 4 players): weight 1/5 vs 1.
    const history: History = { words: {}, imposters: [['ana'], ['ana'], ['ana'], ['ana']] }
    const random = seeded(5)
    let ana = 0
    for (let i = 0; i < 4000; i++) ana += Number(dealRound(settings, history, undefined, random).deal.spies[0] === 0)
    // Expected share: 0.2 / 3.2 ≈ 6%.
    expect(ana / 4000).toBeGreaterThan(0.04)
    expect(ana / 4000).toBeLessThan(0.085)
    // Rounds older than the window no longer count: Ana's weight is back to 1, the others' lower.
    const old: History = { words: {}, imposters: [['ana'], ['ana'], ['ben'], ['cy'], ['dee'], ['ben']] }
    ana = 0
    for (let i = 0; i < 4000; i++) {
      const result = dealRound(settings, old, undefined, random)
      ana += Number(result.deal.spies[0] === 0)
      expect(result.imposters).toHaveLength(7)
      expect(result.imposters.at(-1)).toEqual([['ana', 'ben', 'cy', 'dee'][result.deal.spies[0]!]])
    }
    // Expected share: 1 / (1 + 1/3 + 1/2 + 1/2) ≈ 43%.
    expect(ana / 4000).toBeGreaterThan(0.39)
    expect(ana / 4000).toBeLessThan(0.47)
  })

  test('an identical lineup is never dealt twice in a row', () => {
    const settings = { ...defaults, names: names(3), categories: ['food'] }
    const { deals } = play(settings, 500, 9)
    for (let i = 1; i < deals.length; i++) expect(deals[i]!.spies).not.toEqual(deals[i - 1]!.spies)
    // A constant RNG cannot loop forever.
    const first = dealRound(settings, emptyHistory, undefined, () => 0).deal
    expect(dealRound(settings, emptyHistory, first, () => 0).deal.spies).not.toEqual(first.spies)
  })
})

describe('word bag', () => {
  test('no word repeats until the selected pool is exhausted, then it starts over', () => {
    const settings = { ...defaults, categories: ['animals', 'food'] }
    const size = wordPool(settings).items.length
    const { deals, history } = play(settings, size, 3)
    const ids = deals.map(d => wordId(d.category, d.secret.word))
    expect(new Set(ids).size).toBe(size)
    expect(deals.some(d => d.reshuffled)).toBe(false)
    expect(new Set(deals.map(d => d.category))).toEqual(new Set(['animals', 'food']))
    // Histories are kept per category with prefixed ids.
    for (const id of ['animals', 'food']) {
      expect(history.words[id]!.every(w => w.startsWith(id + ':'))).toBe(true)
    }
    expect(history.words.animals!.length + history.words.food!.length).toBe(size)
    // Exhausted: the next deal resets the selected categories and avoids the last word.
    const again = dealRound(settings, history, deals.at(-1), seeded(4))
    expect(again.deal.reshuffled).toBe(true)
    expect(wordId(again.deal.category, again.deal.secret.word)).not.toBe(ids.at(-1))
    expect(Object.values(again.words).flat()).toEqual([wordId(again.deal.category, again.deal.secret.word)])
  })

  test('the draw is uniform over unused words of every selected category', () => {
    // food has a single word left unplayed; animals has all of its words left.
    const food = categories.find(c => c.id === 'food')!.words.map(w => wordId('food', w.word))
    const animals = categories.find(c => c.id === 'animals')!.words.length
    const history: History = { words: { food: food.slice(1) }, imposters: [] }
    const settings = { ...defaults, categories: ['animals', 'food'] }
    const random = seeded(11)
    let fromFood = 0
    for (let i = 0; i < 3000; i++) {
      const { deal } = dealRound(settings, history, undefined, random)
      if (deal.category === 'food') {
        fromFood++
        expect(wordId('food', deal.secret.word)).toBe(food[0])
      }
    }
    expect(fromFood / 3000).toBeCloseTo(1 / (animals + 1), 2)
  })

  test('other categories keep their history and removed words are forgotten', () => {
    const history: History = { words: { food: ['food:Not a real word'], movies: ['movies:Up'] }, imposters: [] }
    const result = dealRound({ ...defaults, categories: ['food'] }, history, undefined, seeded(2))
    expect(Object.keys(result.words)).toEqual(['food'])
    expect(result.words.food).toEqual([wordId('food', result.deal.secret.word)])
  })

  test('difficulty filters by level and falls back to Mixed when nothing is left', () => {
    const all = wordPool({ categories: ['animals'], difficulty: 'mixed' })
    expect(all.fallback).toBe(false)
    for (const [difficulty, levels] of [['easy', [1]], ['hard', [2, 3]]] as const) {
      const pool = wordPool({ categories: ['animals'], difficulty })
      if (pool.fallback) {
        expect(all.items.some(i => (levels as readonly number[]).includes(i.secret.level))).toBe(false)
        expect(pool.items).toEqual(all.items)
      } else {
        expect(pool.items.length).toBeGreaterThan(0)
        expect(pool.items.every(i => (levels as readonly number[]).includes(i.secret.level))).toBe(true)
      }
    }
    const settings = { ...defaults, categories: ['animals'], difficulty: 'easy' as const }
    expect(() => dealRound(settings, emptyHistory, undefined, seeded(1))).not.toThrow()
  })

  test('the hook stores word and imposter history, and Reset word history clears only words', () => {
    const settings = { ...defaults, categories: ['food', 'movies'] }
    let deal = dealWithHistory(settings, undefined, seeded(1))
    for (let i = 0; i < 20; i++) deal = dealWithHistory(settings, deal, seeded(i + 2))
    const played = [...readHistory(historyKey('food')), ...readHistory(historyKey('movies'))]
    expect(played).toHaveLength(21)
    expect(new Set(played).size).toBe(21)
    expect(played).toContain(wordId(deal.category, deal.secret.word))
    expect(loadRecentImposters()).toHaveLength(12)
    expect(loadRecentImposters().at(-1)).toEqual(deal.spies.map(id => settings.names[id]!.toLowerCase()))
    clearHistory('imposter.')
    expect(readHistory(historyKey('food'))).toEqual([])
    expect(loadRecentImposters()).toHaveLength(12)
  })
})

describe('hints', () => {
  const entry = { word: 'Adobo', hint: 'Stew', clue: 'Vinegar and soy', tl: 'Ulam na maasim', level: 2 as const }
  const plain = { word: 'Sinigang', hint: 'Sour soup', level: 2 as const }
  test.each([
    ['none', false, entry, null],
    ['none', true, entry, null],
    ['vague', false, entry, 'Stew'],
    ['clear', false, entry, 'Vinegar and soy'],
    ['clear', false, plain, 'Sour soup'],
    ['vague', true, entry, 'Ulam na maasim'],
    ['clear', true, entry, 'Ulam na maasim'],
    ['vague', true, plain, 'Sour soup'],
  ] as const)('%s, Taglish %s', (hints, taglish, value, hint) => {
    expect(hintFor(value, { hints, taglish })).toBe(hint)
  })
})
