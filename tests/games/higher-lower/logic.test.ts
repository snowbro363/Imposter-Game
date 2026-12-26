import { describe, expect, test } from 'vitest'
import { decks, format, itemOf, visibleDecks } from '../../../src/games/higher-lower/decks'
import { active, comparable, drawCard, initialSettings, isHigher, newMatch, nextPlayer, reducer, settingsError, standings, streakCap, winners,
  type Match, type Settings } from '../../../src/games/higher-lower/logic'
import { loadSettings, storageKey } from '../../../src/games/higher-lower/useHigherLower'
import { seeded, type Random } from '../../../src/shared/lib/rng'

const names = (n: number) => Array.from({ length: n }, (_, i) => 'P' + i)
const setup = (patch: Partial<Settings> = {}): Settings => ({ ...initialSettings, players: names(3), ...patch })
const begin = (s: Settings, random: Random, pool = decks) => reducer(newMatch(s), { type: 'start', card: drawCard(newMatch(s), pool, random)! })

type Guess = (match: Match) => boolean
function playOut(s: Settings, random: Random, guess: Guess, bet: (m: Match) => number = () => 10, check?: (m: Match) => void) {
  let match = begin(s, random)
  for (let i = 0; match.phase !== 'results' && i < 3000; i++) {
    if (match.phase === 'guess') {
      check?.(match)
      match = reducer(match, { type: 'guess', higher: guess(match), bet: Math.min(bet(match), match.bank[match.player]!) })
    } else match = reducer(match, { type: 'next', card: nextPlayer(match) === undefined ? undefined : drawCard(match, decks, random) })
  }
  return match
}

describe('decks', () => {
  test.each(decks)('$name has valid, unique items', deck => {
    expect(deck.items.length).toBeGreaterThanOrEqual(25)
    expect(new Set(deck.items.map(i => i.id)).size).toBe(deck.items.length)
    for (const item of deck.items) {
      expect(item.value, item.name).toBeGreaterThan(0)
      expect(item.name).toBeTruthy()
      // Everything can be asked about.
      expect(deck.items.some(other => other !== item && comparable(deck, item.value, other.value)), item.name).toBe(true)
    }
  })

  test('the 18+ deck stays hidden until the gate is on', () => {
    expect(visibleDecks(false).some(d => d.audience === 'adult')).toBe(false)
    expect(visibleDecks(true)).toHaveLength(decks.length)
  })

  test('numbers read naturally', () => {
    expect(format(9_500_000, 'people')).toBe('9.5 million')
    expect(format(1_451_000_000, 'people')).toBe('1.45 billion')
    expect(format(7500, 'people')).toBe('7,500')
    expect(format(2_943_000_000, 'usd')).toBe('$2.94 billion')
    expect(format(782_000_000, 'usd')).toBe('$782 million')
    expect(format(1989, 'year')).toBe('1989')
    expect(format(13.1, 'cm')).toBe('13.1 cm')
  })
})

describe('cards', () => {
  test('are always a fair question, and a run carries its card over', () => {
    let previous: Match | undefined
    for (let seed = 0; seed < 60; seed++) playOut(setup(), seeded(seed), isRight, undefined, match => {
      const { deck: id, left, right } = match.card!
      const deck = decks.find(d => d.id === id)!
      expect(left).not.toBe(right)
      expect(comparable(deck, itemOf(deck, left).value, itemOf(deck, right).value)).toBe(true)
      if (match.run > 0 && previous?.card?.deck === id) expect(left).toBe(previous.card.right)
      previous = match
    })
  })

  test('always guessing the same way does not pay', () => {
    const random = seeded(12)
    let up = 0
    let total = 0
    for (let i = 0; i < 250; i++) playOut(setup({ players: names(1) }), random, isRight, undefined, match => {
      up += Number(isHigher(match.card!))
      total++
    })
    expect(total).toBeGreaterThan(3000)
    expect(up / total).toBeGreaterThan(.44)
    expect(up / total).toBeLessThan(.56)
  })

  test('numbers get closer as a streak grows', () => {
    const random = seeded(5)
    const gap = (match: Match) => {
      const deck = decks.find(d => d.id === match.card!.deck)!
      const values = deck.items.map(i => i.value).sort((a, b) => a - b)
      const rank = (id: string) => values.indexOf(itemOf(deck, id).value) / values.length
      return Math.abs(rank(match.card!.left) - rank(match.card!.right))
    }
    const early: number[] = []
    const late: number[] = []
    for (let i = 0; i < 200; i++) playOut(setup({ players: names(1) }), random, isRight, undefined, match => {
      if (match.run < 2) early.push(gap(match))
      if (match.run > 8 && match.run < 14) late.push(gap(match))
    })
    const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length
    expect(mean(late)).toBeLessThan(mean(early) * .7)
  })
})

const isRight: Guess = match => isHigher(match.card!)

describe('modes', () => {
  test('hot streak: a run continues until a miss and the best one counts', () => {
    const random = seeded(1)
    let match = begin(setup(), random)
    for (let i = 0; i < 3; i++) {
      match = reducer(match, { type: 'guess', higher: isRight(match) })
      expect(match.last?.correct).toBe(true)
      match = reducer(match, { type: 'next', card: drawCard(match, decks, random) })
      expect(match.player).toBe(0)
    }
    expect(match.run).toBe(3)
    match = reducer(match, { type: 'guess', higher: !isRight(match) })
    match = reducer(match, { type: 'next', card: drawCard(match, decks, random) })
    expect(match).toMatchObject({ player: 1, run: 0, best: [3, 0, 0], taken: [1, 0, 0] })
  })

  test('a perfect streak stops at the cap', () => {
    const match = playOut(setup({ players: names(2) }), seeded(3), isRight)
    expect(match.phase).toBe('results')
    expect(match.best).toEqual([streakCap, streakCap])
    expect(winners(match)).toEqual([0, 1])
  })

  test('survival: misses cost lives and the last one alive wins', () => {
    const match = playOut(setup({ mode: 'survival', lives: 2 }), seeded(4), m => m.player === 1 ? isRight(m) : !isRight(m))
    expect(match.lives).toEqual([0, 2, 0])
    expect(winners(match)).toEqual([1])
  })

  test('betting: stakes move the bank, zero is out, and you cannot bet what you do not have', () => {
    const random = seeded(6)
    const match = begin(setup({ mode: 'betting' }), random)
    expect(reducer(match, { type: 'guess', higher: true, bet: 101 })).toBe(match)
    expect(reducer(match, { type: 'guess', higher: true })).toBe(match)
    const broke = reducer(match, { type: 'guess', higher: !isRight(match), bet: 100 })
    expect(broke.bank).toEqual([0, 100, 100])
    expect(active(broke, 0)).toBe(false)
    const done = playOut(setup({ mode: 'betting' }), random, m => m.player === 2 ? isRight(m) : !isRight(m), () => 25)
    expect(done.bank).toEqual([0, 0, 225])
    expect(standings(done)[0]!.player).toBe(2)
  })

  test('every mode ends for every table size', () => {
    for (const mode of ['streak', 'survival', 'betting'] as const) for (const size of [1, 2, 5, 12]) {
      const s = setup({ mode, players: names(size) })
      if (settingsError(s)) continue
      const random = seeded(size)
      expect(playOut(s, random, () => random() < .5).phase, mode + size).toBe('results')
    }
  })
})

test('settings: survival needs company, and unknown decks are dropped', () => {
  expect(settingsError(setup({ mode: 'survival', players: ['Solo'] }))).toMatch(/at least 2/)
  localStorage.setItem(storageKey, JSON.stringify({ ...setup(), decks: ['deaths', 'gone'] }))
  expect(loadSettings()).toMatchObject({ players: names(3), decks: ['deaths'] })
})
