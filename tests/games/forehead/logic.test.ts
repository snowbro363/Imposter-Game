import { describe, expect, test } from 'vitest'
import { foreheadReducer, initialSettings, newMatch, ranking, settingsError, view,
  type Action, type ForeheadSettings, type Match } from '../../../src/games/forehead/logic'

const deck = Array.from({ length: 30 }, (_, i) => 'card ' + i)
const run = (match: Match, ...actions: Action[]) => actions.reduce(foreheadReducer, match)
const correct: Action = { type: 'mark', mark: 'correct' }
const pass: Action = { type: 'mark', mark: 'pass' }

const teams: ForeheadSettings = {
  ...initialSettings, mode: 'teams', rounds: 2, seconds: 60,
  teams: [{ name: 'Mango', players: ['Ana', 'Ben', 'Cy'] }, { name: 'Ube', players: ['Dee', 'Eli'] }],
}
const solo: ForeheadSettings = { ...initialSettings, mode: 'solo', rounds: 2, players: ['Ana', 'Ben', 'Cy'] }

describe('teams', () => {
  test('passes are unlimited, fouls never count and the recap lists the turn’s cards', () => {
    let m = run(newMatch(teams), { type: 'start', deck }, { type: 'play' }, pass, pass, pass, correct, pass, correct)
    expect(view(m)).toMatchObject({ correct: 2, passes: 4, card: 'card 6', guesser: 'Ana', side: 'Mango' })
    m = run(m, { type: 'end' })
    const v = view(m)
    expect(v.phase).toBe('recap')
    expect(v.cards).toEqual([
      { card: 'card 0', mark: 'pass' }, { card: 'card 1', mark: 'pass' }, { card: 'card 2', mark: 'pass' },
      { card: 'card 3', mark: 'correct' }, { card: 'card 4', mark: 'pass' }, { card: 'card 5', mark: 'correct' },
    ])
    expect(v.standings.map(s => s.score)).toEqual([2, 0])
    expect(v.clueGivers).toEqual(['Ben', 'Cy'])
  })

  test('undo during a turn takes the card back', () => {
    const m = run(newMatch(teams), { type: 'start', deck }, { type: 'play' }, correct, pass, { type: 'undo' })
    expect(view(m)).toMatchObject({ correct: 1, passes: 0, card: 'card 1' })
  })

  test('teams alternate, guessers rotate and the match ends after every round', () => {
    let m = run(newMatch(teams), { type: 'start', deck })
    const turns: string[] = []
    while (m.game.phase !== 'results') {
      const v = view(m)
      turns.push(v.side + ':' + v.guesser)
      m = run(m, { type: 'play' }, correct, { type: 'end' }, { type: 'next' })
    }
    expect(turns).toEqual(['Mango:Ana', 'Ube:Dee', 'Mango:Ben', 'Ube:Eli'])
    expect(view(m).standings.map(s => s.score)).toEqual([2, 2])
    expect(ranking(view(m).standings).winners).toHaveLength(2)
  })
})

describe('free-for-all', () => {
  test('the roster rotates and each guesser scores alone', () => {
    let m = run(newMatch(solo), { type: 'start', deck })
    const guessers: string[] = []
    let turn = 0
    while (m.game.phase !== 'results') {
      guessers.push(view(m).guesser)
      const marks: Action[] = Array.from({ length: turn % 3 }, () => correct)
      m = run(m, { type: 'play' }, pass, ...marks, { type: 'end' }, { type: 'next' })
      turn++
    }
    expect(guessers).toEqual(['Ana', 'Ben', 'Cy', 'Ana', 'Ben', 'Cy'])
    const v = view(m)
    expect(v.standings.map(s => [s.name, s.score])).toEqual([['Ana', 0], ['Ben', 2], ['Cy', 4]])
    expect(ranking(v.standings).winners.map(w => w.name)).toEqual(['Cy'])
  })

  test('everyone but the guesser gives clues, and play again resets scores', () => {
    let m = run(newMatch(solo), { type: 'start', deck })
    expect(view(m).clueGivers).toEqual(['Ben', 'Cy'])
    m = run(m, { type: 'play' }, correct, { type: 'end' })
    expect(view(m).standings[0]!.score).toBe(1)
    m = run(m, { type: 'setup' }, { type: 'start', deck })
    expect(view(m).standings.every(s => s.score === 0)).toBe(true)
  })
})

describe('settings', () => {
  test('switching mode in setup swaps the engine', () => {
    const m = foreheadReducer(newMatch(teams), { type: 'configure', settings: solo })
    expect(m.mode).toBe('solo')
    expect(foreheadReducer(m, { type: 'configure', settings: teams }).mode).toBe('teams')
  })

  test('invalid settings never start', () => {
    expect(settingsError(teams)).toBe('')
    expect(settingsError(solo)).toBe('')
    expect(settingsError({ ...solo, players: ['Ana', 'Ben'] })).toMatch(/3 to 12/)
    expect(settingsError({ ...teams, teams: [teams.teams[0], { name: 'Ube', players: ['Dee'] }] })).toMatch(/2 to 6/)
    expect(settingsError({ ...solo, players: ['Ana', 'ana', 'Cy'] })).toMatch(/different/)
    expect(settingsError({ ...solo, seconds: 30 })).toMatch(/turn length/)
    expect(settingsError({ ...solo, packs: [] })).toMatch(/deck/)
    expect(settingsError(solo, ['movies'])).toMatch(/deck/)
    const m = newMatch({ ...solo, players: ['Ana'] })
    expect(foreheadReducer(m, { type: 'start', deck })).toBe(m)
    expect(foreheadReducer(newMatch(solo), { type: 'start', deck: [] }).game.phase).toBe('setup')
  })
})
