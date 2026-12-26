import { describe, expect, test } from 'vitest'
import { foreheadPacks } from '../../../src/content/prompts/forehead'
import { categories } from '../../../src/content/words'
import { buildDeck, cardsNeeded, deckPacks, drawDeck, historyKey } from '../../../src/games/forehead/deck'
import { initialSettings, type ForeheadSettings } from '../../../src/games/forehead/logic'
import { readHistory } from '../../../src/shared/lib/bag'
import { seeded } from '../../../src/shared/lib/rng'

describe('content', () => {
  test('each Forehead Guess pack has 60+ unique cards', () => {
    expect(foreheadPacks.map(p => p.name)).toEqual(['Pinoy Celebrities & Icons', 'Actions to Act Out', 'Famous Characters',
      'Family-safe Actions', 'After Dark'])
    for (const pack of foreheadPacks) {
      expect(pack.prompts.length).toBeGreaterThanOrEqual(60)
      expect(new Set(pack.prompts.map(p => p.toLowerCase())).size).toBe(pack.prompts.length)
      expect(pack.prompts.every(p => p.trim() === p && p.length > 1)).toBe(true)
    }
  })

  test('word bank decks keep only level 1–2 words and honour the 18+ gate', () => {
    const packs = deckPacks(false)
    const movies = categories.find(c => c.id === 'movies')!
    expect(packs.find(p => p.id === 'movies')!.cards).toEqual(movies.words.filter(w => w.level <= 2).map(w => w.word))
    const adult = [...categories, ...foreheadPacks].filter(c => c.audience === 'adult').map(c => c.id)
    expect(adult).toContain('forehead-after-dark')
    expect(packs.some(p => adult.includes(p.id))).toBe(false)
    expect(new Set(deckPacks(true).map(p => p.id)).size).toBe(deckPacks(true).length)
  })
})

describe('no repeats', () => {
  const settings: ForeheadSettings = { ...initialSettings, mode: 'solo', players: ['A', 'B', 'C'], rounds: 1, seconds: 60,
    packs: ['forehead-icons'] }

  test('back-to-back games deal fresh cards until a pack runs out', () => {
    const size = foreheadPacks[0]!.prompts.length
    const needed = cardsNeeded(settings)
    expect(needed).toBe(54)
    const random = seeded(7)
    const first = buildDeck(settings, false, random)
    expect(first).toHaveLength(needed)
    expect(readHistory(historyKey('forehead-icons'))).toHaveLength(needed)
    const second = buildDeck(settings, false, random)
    const fresh = size - needed
    // The second deck uses up the rest of the pack before any card from the first game returns.
    expect(second.filter(card => !first.includes(card))).toHaveLength(fresh)
    expect(new Set(second).size).toBe(second.length)
  })

  test('drawDeck spreads the draw across packs and reports each history', () => {
    const packs = [
      { id: 'a', name: 'A', emoji: '', source: 'forehead' as const, cards: ['a1', 'a2', 'a3', 'a4'] },
      { id: 'b', name: 'B', emoji: '', source: 'bank' as const, cards: ['b1', 'b2', 'b3', 'shared'] },
    ]
    const history: Record<string, string[]> = { a: ['a1', 'a2'], b: [] }
    const { deck, used } = drawDeck(packs, 4, id => history[id] ?? [], seeded(3))
    expect(deck.filter(c => c.startsWith('a')).sort()).toEqual(['a3', 'a4'])
    expect(used.a!.sort()).toEqual(['a1', 'a2', 'a3', 'a4'])
    expect(used.b).toHaveLength(2)
    expect(deck).toHaveLength(4)
  })
})
