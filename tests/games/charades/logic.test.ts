import { test } from 'vitest'
import assert from 'node:assert/strict'
import { charadesReducer as reduce, classicSettings, initialSettings, makeDeck, newMatch, settingsError, turnInfo, type Match } from '../../../src/games/charades/logic'

const deck = ['One', 'Two', 'Three', 'Four']
function start(rounds = 3) {
  return reduce(newMatch({ ...initialSettings, rounds }), { type: 'start', deck })
}
const play = (g: Match) => reduce(g, { type: 'play' })
const end = (g: Match) => reduce(g, { type: 'end' })
const next = (g: Match) => reduce(g, { type: 'next' })
const mark = (g: Match, mark: 'correct' | 'pass' | 'foul') => reduce(g, { type: 'mark', mark })

test('classic charades accepts pairs and deals solo stunts instead of team scenes', () => {
  const [a, b] = classicSettings.teams
  assert.equal(settingsError(classicSettings), '')
  assert.ok(settingsError({ ...classicSettings, teams: [{ ...a, players: ['One'] }, b] }))
  assert.ok(settingsError({ ...initialSettings, teams: [a, b] }))
  assert.ok(settingsError({ ...classicSettings, packs: ['scenes'] }))
  assert.ok(settingsError({ ...initialSettings, packs: ['solo'] }))
  const all = makeDeck(classicSettings)
  assert.equal(new Set(all).size, 300)
  assert.ok(all.includes('Juggling oranges'))
  assert.ok(!all.includes('A relay race'))
})

test('classic charades rotates the actor through both teams and scores a full match', () => {
  let game = reduce(newMatch(classicSettings), { type: 'start', deck })
  for (const player of ['Player 1', 'Player 3', 'Player 2', 'Player 4']) {
    assert.equal(turnInfo(game).player, player)
    game = next(end(mark(play(game), player === 'Player 3' ? 'pass' : 'correct')))
  }
  assert.equal(game.phase, 'results')
  assert.deepEqual(game.scores, [2, 1])
  assert.equal(reduce(game, { type: 'setup' }).settings.variant, 'classic')
})

test('reverse charades validates teams, packs and timings', () => {
  const [a, b] = initialSettings.teams
  assert.equal(settingsError(initialSettings), '')
  assert.ok(settingsError({ ...initialSettings, teams: [a, a] }))
  assert.ok(settingsError({ ...initialSettings, teams: [{ ...a, players: ['A', 'B'] }, b] }))
  assert.ok(settingsError({ ...initialSettings, teams: [{ ...a, players: ['A', 'B', ' a '] }, b] }))
  assert.ok(settingsError({ ...initialSettings, seconds: 0 }))
  assert.ok(settingsError({ ...initialSettings, rounds: -1 }))
  assert.ok(settingsError({ ...initialSettings, packs: [] }))
  const all = makeDeck(initialSettings)
  assert.equal(new Set(all).size, all.length)
  assert.ok(all.length >= 300)
  const actions = makeDeck({ ...initialSettings, packs: ['actions'] })
  assert.equal(actions.length, 50)
  assert.ok(actions.includes('Packing a suitcase'))
})

test('reverse charades limits passes, allows undo, scores fouls and locks a closed turn', () => {
  const ready = start()
  assert.equal(mark(ready, 'correct'), ready)
  const pass = mark(play(ready), 'pass')
  assert.equal(mark(pass, 'pass'), pass)
  assert.deepEqual(reduce(pass, { type: 'undo' }), play(ready))
  const correct = mark(pass, 'correct')
  assert.equal(turnInfo(correct).points, 1)
  const recap = end(mark(mark(correct, 'foul'), 'foul'))
  assert.deepEqual(recap.scores, [-1, 0])
  assert.equal(end(recap), recap)
  assert.equal(mark(recap, 'correct'), recap)
  assert.equal(reduce(recap, { type: 'undo' }), recap)
  const other = next(recap)
  assert.equal(other.cursor, 5)
  assert.deepEqual(other.marks, [])
  assert.equal(turnInfo(other).teamIndex, 1)
})

test('teams alternate with rotating guessers, equal turns and a clean replay', () => {
  let g = start(4)
  const guessers = []
  for (let i = 0; i < 8; i++) {
    assert.equal(g.phase, 'ready')
    guessers.push(turnInfo(g).player)
    assert.equal(turnInfo(g).teamIndex, i % 2)
    assert.equal(turnInfo(g).round, Math.floor(i / 2) + 1)
    g = next(end(mark(play(g), 'correct')))
  }
  assert.deepEqual(guessers, ['Player 1','Player 4','Player 2','Player 5','Player 3','Player 6','Player 1','Player 4'])
  assert.equal(g.phase, 'results')
  assert.deepEqual(g.scores, [4, 4])
  assert.deepEqual(reduce(g, { type: 'start', deck }), start(4))
})
