import { describe, expect, test } from 'vitest'
import { rarePacks, type RarePrompt } from '../../../src/content/prompts/rare-answer'
import { groupAnswers, initialSettings, isObvious, newMatch, rarityOf, reducer, sameAnswer, settingsError, winners, type Action, type Match,
  type Settings } from '../../../src/games/rare-answer/logic'
import { loadSettings, storageKey } from '../../../src/games/rare-answer/useRareAnswer'

const settings: Settings = { ...initialSettings, players: ['Ana', 'Ben', 'Cris', 'Dina'], rounds: 5 }
const fruit = rarePacks[0]!.prompts.find(p => p.text === 'A fruit')!
const play = (match: Match, ...actions: Action[]) => actions.reduce(reducer, match)
const answered = (answers: string[], s = settings, prompt: RarePrompt = fruit) => play(newMatch(s), { type: 'start', prompt }, { type: 'go' },
  ...answers.flatMap((text): Action[] => [{ type: 'ready' }, { type: 'answer', text }]))

describe('prompts', () => {
  const prompts = rarePacks.flatMap(p => p.prompts)
  test('are unique, plentiful and list their obvious answers', () => {
    expect(new Set(prompts.map(p => p.id)).size).toBe(prompts.length)
    for (const pack of rarePacks) expect(pack.prompts.length, pack.name).toBeGreaterThanOrEqual(25)
    for (const p of prompts) {
      expect(p.obvious.length, p.text).toBeGreaterThanOrEqual(5)
      expect(p.obvious.flat().every(a => a.length > 0), p.text).toBe(true)
    }
  })
  test('different obvious answers never match each other', () => {
    const clashes = prompts.flatMap(p => p.obvious.flatMap((a, i) => p.obvious.slice(i + 1)
      .filter(b => a.some(x => b.some(y => sameAnswer(x, y)))).map(b => `${p.text}: ${a[0]} = ${b[0]}`)))
    expect(clashes).toEqual([])
  })
})

describe('matching answers', () => {
  test.each([['Lion', 'lions'], ['Spider-Man', 'spiderman'], ['The Joker', 'joker'], ['Beyoncé', 'beyonce'], ['strawbery', 'Strawberry'], ['watermelon', 'water melon'], ['Rocky II', 'rocky 2']])(
    '%s = %s', (a, b) => expect(sameAnswer(a, b)).toBe(true))
  test.each([['horse', 'house'], ['cat', 'bat'], ['pear', 'bear'], ['', 'apple'], ['Austria', 'Austrian empire'], ['Iran', 'Iraq'], ['lime', 'limes and lemons'], ['World War 1', 'world war 2'], ['World War I', 'World War II']])(
    '%s ≠ %s', (a, b) => expect(sameAnswer(a, b)).toBe(false))
  test('obvious answers are spotted in any listed spelling', () => {
    expect(isObvious(fruit, 'Apples')).toBe(true)
    expect(isObvious(fruit, 'durian')).toBe(false)
  })
  test('blank answers are left out', () => {
    expect(groupAnswers(['', '  ', '!!', 'kiwi']).map(g => g.players)).toEqual([[3]])
  })
})

describe('scoring', () => {
  test('rare 3, obvious 1, shared 0', () => {
    const match = play(answered(['Durian', 'apple', 'Mangoes', 'mangoes ']), { type: 'accept' })
    expect(match.gained).toEqual([3, 1, 0, 0])
    expect(match.rare).toEqual([1, 0, 0, 0])
  })

  test('the group can rule out, merge and split answers', () => {
    const match = answered(['Durian', 'car', 'kiwi', 'chinese gooseberry'])
    const judged = play(match, { type: 'toggle', group: 1 }, { type: 'merge', groups: [2, 3] })
    expect(judged.groups.map(g => rarityOf(fruit, g))).toEqual(['rare', 'none', 'same'])
    expect(play(judged, { type: 'accept' }).gained).toEqual([3, 0, 0, 0])
    const undone = play(judged, { type: 'toggle', group: 1 }, { type: 'split', group: 2 })
    expect(undone.groups).toEqual(match.groups)
    // Nonsense changes nothing.
    expect(reducer(match, { type: 'merge', groups: [1, 1] })).toBe(match)
    expect(reducer(match, { type: 'split', group: 0 })).toBe(match)
    expect(reducer(match, { type: 'toggle', group: 9 })).toBe(match)
  })

  test('the last round counts double, then the match ends', () => {
    let match = newMatch(settings)
    match = play(match, { type: 'start', prompt: fruit })
    for (let round = 1; round <= 5; round++) {
      expect(match.round).toBe(round)
      match = play(match, { type: 'go' }, ...['Durian', 'apple', 'apple', ''].flatMap((text): Action[] => [{ type: 'ready' }, { type: 'answer', text }]),
        { type: 'accept' }, { type: 'next', prompt: fruit })
    }
    expect(match.phase).toBe('results')
    expect(match.scores).toEqual([18, 0, 0, 0])
    expect(winners(match)).toEqual([0])
  })

  test('out loud: a point for each unique answer', () => {
    const match = play(newMatch({ ...settings, mode: 'loud' }), { type: 'start', prompt: fruit }, { type: 'go' }, { type: 'unique', players: [1, 3] })
    expect(match).toMatchObject({ phase: 'scores', gained: [0, 1, 0, 1] })
  })
})

test('settings: out loud needs three, and unknown packs are dropped', () => {
  expect(settingsError({ ...settings, mode: 'loud', players: ['Ana', 'Ben'] })).toMatch(/at least 3/)
  localStorage.setItem(storageKey, JSON.stringify({ ...settings, packs: ['dark', 'gone'] }))
  expect(loadSettings()).toMatchObject({ players: settings.players, packs: ['dark'] })
})
