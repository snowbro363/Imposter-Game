import { expect, test } from 'vitest'
import { createTurnEngine, type TurnSettings } from '../../src/shared/engines/teamTurns'

const settings: TurnSettings = {
  teams: [{ name: 'A', players: ['a1', 'a2'] }, { name: 'B', players: ['b1'] }],
  rounds: 2, seconds: 60,
}

test('unlimited passes by default, custom points and a full match', () => {
  const { newMatch, reducer, turnInfo } = createTurnEngine<TurnSettings>({
    validate: () => '', points: { correct: 2, pass: 0, foul: -1 },
  })
  let g = reducer(newMatch(settings), { type: 'start', deck: ['x', 'y'] })
  g = reducer(g, { type: 'play' })
  g = reducer(reducer(reducer(g, { type: 'mark', mark: 'pass' }), { type: 'mark', mark: 'pass' }), { type: 'mark', mark: 'correct' })
  expect(turnInfo(g)).toMatchObject({ passes: 2, correct: 1, points: 2, card: 'y' })
  const players = []
  for (let turn = 0; turn < 4; turn++) {
    players.push(turnInfo(g).player)
    if (g.phase === 'ready') g = reducer(g, { type: 'play' })
    g = reducer(reducer(g, { type: 'end' }), { type: 'next' })
  }
  expect(players).toEqual(['a1', 'b1', 'a2', 'b1'])
  expect(g.phase).toBe('results')
  expect(g.scores).toEqual([2, 0])
})

test('invalid settings or an empty deck never start', () => {
  const { newMatch, reducer } = createTurnEngine<TurnSettings>({ validate: () => 'nope' })
  const g = newMatch(settings)
  expect(reducer(g, { type: 'start', deck: ['x'] })).toBe(g)
})
