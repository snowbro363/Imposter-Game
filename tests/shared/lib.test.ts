import { describe, expect, test } from 'vitest'
import { drawFromBag, drawManyFromBag, readHistory, writeHistory, clearHistory } from '../../src/shared/lib/bag'
import { seeded, weightedSample, pick, between } from '../../src/shared/lib/rng'
import { beatTimes, secondsPerBeat } from '../../src/shared/audio/scheduler'
import { routeFrom } from '../../src/app/useRoute'

describe('rng', () => {
  test('seeded sources replay and stay in [0, 1)', () => {
    const a = seeded(42), b = seeded(42)
    const values = Array.from({ length: 1000 }, () => a())
    expect(values).toEqual(Array.from({ length: 1000 }, () => b()))
    expect(values.every(v => v >= 0 && v < 1)).toBe(true)
    expect(new Set(values).size).toBeGreaterThan(990)
  })

  test('weightedSample favours heavy items and never repeats', () => {
    const random = seeded(7)
    const counts = { a: 0, b: 0 }
    for (let i = 0; i < 4000; i++) counts[weightedSample(['a', 'b'] as const, 1, v => v === 'a' ? 3 : 1, random)[0]!]++
    expect(counts.a / counts.b).toBeGreaterThan(2.6)
    expect(counts.a / counts.b).toBeLessThan(3.4)
    const sample = weightedSample([1, 2, 3, 4, 5], 5, () => 1, random)
    expect([...sample].sort()).toEqual([1, 2, 3, 4, 5])
    expect(weightedSample([1, 2], 2, () => 0, random)).toHaveLength(2)
  })

  test('pick and between handle edges', () => {
    expect(pick([], seeded(1))).toBeUndefined()
    expect(between(5, 10, () => 0)).toBe(5)
  })
})

describe('bag', () => {
  const items = ['a', 'b', 'c', 'd']
  const id = (s: string) => s

  test('every item appears once before any repeats', () => {
    const random = seeded(3)
    let used: string[] = []
    const seen: string[] = []
    for (let i = 0; i < items.length; i++) {
      const draw = drawFromBag(items, id, used, random)!
      expect(draw.reset).toBe(false)
      seen.push(draw.item)
      used = draw.used
    }
    expect([...seen].sort()).toEqual(items)
    const after = drawFromBag(items, id, used, random, seen.at(-1))!
    expect(after.reset).toBe(true)
    expect(after.item).not.toBe(seen.at(-1))
    expect(after.used).toEqual([after.item])
  })

  test('ignores stale ids and draws whole decks', () => {
    expect(drawFromBag(items, id, ['gone', 'a', 'b', 'c'], seeded(1))!.item).toBe('d')
    const deck = drawManyFromBag(items, id, ['a'], 3, seeded(2))
    expect(new Set(deck.items).size).toBe(3)
    expect(deck.items).not.toContain('a')
    expect(drawFromBag([], id, [])).toBeUndefined()
  })

  test('a whole-deck draw keeps every dealt id in the history', () => {
    const deck = drawManyFromBag(items, id, ['a', 'gone'], 2, seeded(4))
    expect(deck.reset).toBe(false)
    expect([...deck.used].sort()).toEqual(['a', ...deck.items].sort())
    // The next deal must use the one item left before anything repeats.
    const next = drawManyFromBag(items, id, deck.used, 3, seeded(5))
    expect(next.reset).toBe(true)
    expect(next.items[0]).toBe(items.find(i => !deck.used.includes(i)))
    expect([...next.used].sort()).toEqual([...next.items].sort())
    expect(new Set(next.items).size).toBe(3)
  })

  test('history persists per key and clears by prefix', () => {
    writeHistory('imposter.food', ['x'])
    writeHistory('forehead.food', ['y'])
    expect(readHistory('imposter.food')).toEqual(['x'])
    clearHistory('imposter.')
    expect(readHistory('imposter.food')).toEqual([])
    expect(readHistory('forehead.food')).toEqual(['y'])
  })
})

describe('scheduler', () => {
  test('beat times are evenly spaced from the loop start', () => {
    expect(secondsPerBeat(120)).toBe(.5)
    expect(beatTimes(10, 120, 10, 11.6).map(b => b.time)).toEqual([10, 10.5, 11, 11.5])
    expect(beatTimes(10, 120, 10.2, 11.2).map(b => b.index)).toEqual([1, 2])
  })
})

describe('routing', () => {
  test('accepts only known game ids', () => {
    expect(routeFrom('#/imposter', ['imposter'])).toBe('imposter')
    expect(routeFrom('#imposter', ['imposter'])).toBe('imposter')
    expect(routeFrom('#/nope', ['imposter'])).toBeNull()
    expect(routeFrom('', ['imposter'])).toBeNull()
  })
})
