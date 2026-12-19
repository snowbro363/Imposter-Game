import { describe, expect, test } from 'vitest'
import type { Entry } from '../../src/content/schema'
import { categories, categoryGroups, visibleCategories } from '../../src/content/words'

const ADULT_GROUP = 'After Dark'
// Short words that may appear in a hint even when they are part of a longer answer.
const STOP = new Set(['about', 'from', 'that', 'their', 'them', 'they', 'this', 'what', 'when', 'with', 'your'])

/** The key answers and aliases are compared by: lowercase, letters and numbers only. */
const key = (text: string) => text.toLowerCase().replace(/[^\p{Letter}\p{Number}]/gu, '')
const tokens = (text: string) => text.toLowerCase().split(/[^\p{Letter}\p{Number}]+/u).filter(Boolean)
  .map(t => t.length > 3 ? t.replace(/s$/, '') : t)
const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length
const sorted = (list: string[]) => [...list].sort((a, b) => a.localeCompare(b, 'en'))

/** Why `text` gives away `answer`, or '' when it does not. */
function leak(text: string, answer: string): string {
  const said = tokens(text)
  const parts = tokens(answer)
  const joined = said.join(' ')
  if (joined === parts.join(' ') || ` ${joined} `.includes(` ${parts.join(' ')} `)) return 'the answer'
  const part = parts.find(p => p.length >= 4 && !STOP.has(p) && said.includes(p))
  if (part) return `"${part}"`
  const whole = key(answer)
  if (whole.length >= 5 && key(text).includes(whole)) return 'the answer, run together'
  return ''
}

const entries = categories.flatMap(c => c.words.map(entry => ({ category: c, entry })))
const label = (e: Entry) => e.word

describe('the Imposter word bank', () => {
  test('category ids are unique and the picker groups are alphabetical', () => {
    expect(new Set(categories.map(c => c.id)).size).toBe(categories.length)
    for (const group of categoryGroups) {
      const names = group.categories.map(c => c.name)
      expect(names, group.name).toEqual(sorted(names))
    }
  })

  test('every category has at least 50 answers in alphabetical order', () => {
    for (const c of categories) {
      expect(c.words.length, c.name).toBeGreaterThanOrEqual(50)
      const list = c.words.map(label)
      expect(list, c.name).toEqual(sorted(list))
    }
  })

  test('answers and aliases are unique across the whole bank', () => {
    const owner = new Map<string, string>()
    const clashes: string[] = []
    for (const { category, entry } of entries) {
      for (const k of new Set([entry.word, ...entry.aliases ?? []].map(key))) {
        if (!k) clashes.push(`${category.name}: "${entry.word}" has an empty key`)
        const first = owner.get(k)
        if (first) clashes.push(`"${k}" is used by ${first} and ${category.name}: ${entry.word}`)
        else owner.set(k, `${category.name}: ${entry.word}`)
      }
    }
    expect(clashes).toEqual([])
  })

  test('hints, clues and Taglish hints are 1–4 words and never give the answer away', () => {
    const problems: string[] = []
    for (const { category, entry } of entries) {
      const where = `${category.name}: ${entry.word}`
      if (!entry.clue) problems.push(`${where} has no clue`)
      if (entry.clue && key(entry.clue) === key(entry.hint)) problems.push(`${where} repeats its hint as the clue`)
      for (const [field, text] of [['hint', entry.hint], ['clue', entry.clue], ['tl', entry.tl]] as const) {
        if (text === undefined) continue
        const count = words(text)
        if (count < 1 || count > 4) problems.push(`${where} ${field} has ${count} words: "${text}"`)
        for (const answer of [entry.word, ...entry.aliases ?? []]) {
          const why = leak(text, answer)
          if (why) problems.push(`${where} ${field} "${text}" contains ${why} (${answer})`)
        }
      }
    }
    expect(problems).toEqual([])
  })

  test('levels are 1, 2 or 3', () => {
    for (const { category, entry } of entries) expect([1, 2, 3], `${category.name}: ${entry.word}`).toContain(entry.level)
  })

  test('every Pinoy Life answer has a Taglish hint', () => {
    const pinoy = categories.find(c => c.id === 'pinoy')!
    expect(pinoy.words.filter(e => !e.tl).map(label)).toEqual([])
  })

  test('18+ categories live in After Dark and stay hidden until the gate is on', () => {
    for (const group of categoryGroups) {
      for (const c of group.categories) {
        expect(c.audience === 'adult', `${group.name}: ${c.name}`).toBe(group.name === ADULT_GROUP)
      }
    }
    expect(categoryGroups.find(g => g.name === ADULT_GROUP)?.categories.length).toBeGreaterThan(0)
    expect(visibleCategories(false).some(c => c.audience === 'adult')).toBe(false)
    expect(visibleCategories(true)).toHaveLength(categories.length)
  })
})
