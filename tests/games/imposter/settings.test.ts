import { expect, test } from 'vitest'
import { defaults, validate } from '../../../src/games/imposter/logic/reducer'
import { loadSettings } from '../../../src/games/imposter/useImposter'

const save = (value: unknown) => localStorage.setItem('imposter.settings.v1', JSON.stringify(value))

test('settings saved before the new options load with their defaults', () => {
  const old = { names: ['Ana', 'Ben', 'Cy', 'Dee'], categories: ['food'], minutes: '5', loops: 2, imposters: null,
    inPerson: true, muted: true }
  save(old)
  const settings = loadSettings()
  expect(settings).toEqual({ ...old, muted: undefined, difficulty: 'mixed', hints: 'vague', taglish: false,
    tieRule: 'revote' })
  expect('muted' in settings).toBe(false)
  expect(validate(settings)).toBe('')
})

test('the oldest saves, without a voting method, still load', () => {
  save({ names: ['A', 'B', 'C'], categories: ['animals'], minutes: '3', loops: 1, imposters: 1, muted: false })
  expect(loadSettings()).toMatchObject({ names: ['A', 'B', 'C'], inPerson: false, tieRule: 'revote' })
})

test('new settings round-trip and invalid ones fall back to the defaults', () => {
  const custom = { ...defaults, difficulty: 'hard', hints: 'clear', taglish: true, tieRule: 'imposters' }
  save(custom)
  expect(loadSettings()).toEqual(custom)
  for (const patch of [{ difficulty: 'expert' }, { hints: 1 }, { taglish: 'yes' }, { tieRule: null }]) {
    save({ ...defaults, ...patch })
    expect(loadSettings()).toEqual(defaults)
  }
  localStorage.setItem('imposter.settings.v1', '{not json')
  expect(loadSettings()).toEqual(defaults)
})
