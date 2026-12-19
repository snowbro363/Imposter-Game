import test from 'node:test'
import assert from 'node:assert/strict'
import { categories } from '../src/data/words'
import { dealRound, defaults, gameReducer, initialGame, maxSpies, spyCount, validate } from '../src/state/gameReducer'
import { Phase, type Game } from '../src/state/types'
import { shuffle } from '../src/utils/shuffle'
import { matches, levenshtein } from '../src/utils/levenshtein'

const next = (game: Game) => gameReducer(game, { type: 'next' })
const guess = (game: Game, value: string) => gameReducer(game, { type: 'guess', value })
const names = (size: number) => Array.from({ length: size }, (_, i) => 'P' + i)

function start(size: number, spies: number[]) {
  const settings = { ...defaults, names: names(size), imposters: spies.length, loops: 2 }
  const deal = { ...dealRound(settings), spies }
  return gameReducer(initialGame(settings), { type: 'start', deal })
}

function discuss(size: number, spies: number[]) {
  let g = start(size, spies)
  for (let i = 0; i < size * 3; i++) {
    assert.equal(g.phase, i < size ? Phase.Reveal : Phase.Describe)
    g = next(g)
  }
  assert.equal(g.phase, Phase.Discuss)
  return g
}

function ballot(game: Game, target?: number) {
  let g = next(game)
  const active = game.active
  for (const [i, voter] of active.entries()) {
    assert.equal(g.phase, Phase.Handoff)
    g = next(g)
    assert.equal(g.phase, Phase.Vote)
    assert.equal(gameReducer(g, { type: 'vote', target: voter }), g)
    const choice = target === undefined || target === voter ? active[(i+1)%active.length]! : target
    g = gameReducer(g, { type: 'vote', target: choice })
    assert.equal(gameReducer(g, { type: 'vote', target: choice }), g)
  }
  assert.equal(g.phase, Phase.Count)
  return next(g)
}

test('bank has distinct categories and useful hints', () => {
  assert.ok(categories.length >= 17)
  assert.equal(new Set(categories.map(c => c.id)).size, categories.length)
  for (const c of categories) {
    assert.ok(c.words.length >= 30)
    assert.equal(new Set(c.words.map(e => e.word.toLowerCase())).size, c.words.length)
    for (const { word, hint } of c.words) {
      assert.ok(word && hint && hint.split(/\s+/).length <= 4)
      assert.ok(!hint.toLowerCase().includes(word.toLowerCase()))
    }
  }
  assert.equal(categories.flatMap(c => c.words).find(e => e.word === 'Flower')?.hint, 'Grows in a garden')
})

test('Fisher–Yates swaps including index zero without mutating input', () => {
  const original = [1,2,3,4]
  assert.deepEqual(shuffle(original, () => 0), [2,3,4,1])
  assert.deepEqual(shuffle(original, () => .999), original)
  assert.deepEqual(original, [1,2,3,4])
})

test('settings enforce names, categories, time and minority limits', () => {
  for (const patch of [{ names: ['a','b',' A '] }, { names: ['a','b',' '] }, { categories: [] },
    { minutes: '' }, { minutes: '61' }, { loops: 4 }, { imposters: 3 }, { imposters: 0 }]) {
    assert.ok(validate({ ...defaults, ...patch }))
  }
  assert.equal(validate(defaults), '')
})

test('deals assign unique imposters and rotate turn order for all group sizes', () => {
  for (let size = 3; size <= 12; size++) {
    const s = { ...defaults, names: names(size), categories: ['nature'] }
    assert.equal(spyCount(s), size < 6 ? 1 : 2)
    for (const imposters of [null, maxSpies(size)]) {
      const settings = { ...s, imposters }
      const deal = dealRound(settings, undefined, () => .5)
      assert.equal(deal.category, 'nature')
      assert.equal(new Set(deal.spies).size, spyCount(settings))
      assert.deepEqual(deal.order, s.names.map((_, i) => (i + Math.floor(size/2))%size))
      const replay = dealRound(settings, deal, () => .5)
      assert.notEqual(deal.secret.word, replay.secret.word)
      assert.notDeepEqual(new Set(deal.spies), new Set(replay.spies))
    }
  }
})

test('one insertion, deletion or substitution is accepted', () => {
  for (const typo of [' FlowER ', 'flwer', 'flowerr', 'flouer']) assert.ok(matches(typo, 'Flower'))
  assert.equal(levenshtein('kitten','sitting'), 3)
  assert.ok(!matches('tower','flower'))
  assert.ok(!matches('','X'))
})

test('crew catches a single imposter, awards points once and replays', () => {
  const caught = ballot(discuss(3,[1]), 1)
  assert.equal(caught.phase, Phase.Guess)
  const g = guess(caught, '')
  assert.equal(g.phase, Phase.Results)
  assert.equal(g.winner, 'crew')
  assert.deepEqual(g.score, { crew: 1, imposters: 0, points: { p0: 1, p1: 0, p2: 1 } })
  assert.equal(guess(g, caught.deal.secret.word), g)
  const replay = gameReducer(g, { type: 'start', deal: dealRound(g.settings,g.deal) })
  assert.equal(replay.phase, Phase.Reveal)
  assert.deepEqual(replay.ballots, [])
  assert.equal(replay.score, g.score)
})

test('tie and wrong single-imposter vote award imposters', () => {
  const g = discuss(5,[0])
  assert.equal(ballot(g).outcome, 'tie')
  assert.equal(ballot(g).winner, 'imposters')
  assert.equal(ballot(g, 1).winner, 'imposters')
})

test('two imposters can steal on either guess, both must be caught', () => {
  const g = ballot(discuss(6,[0,2]),0)
  assert.equal(guess(g, g.deal.secret.word).outcome,'stolen')
  const remaining = guess(g, '')
  assert.equal(remaining.phase, Phase.Elimination)
  assert.deepEqual(remaining.active,[1,2,3,4,5])
  const second = ballot(next(remaining),2)
  assert.equal(second.ballots.length,2)
  assert.equal(guess(second, g.deal.secret.word).winner, 'imposters')
  assert.equal(guess(second,'').winner, 'crew')
})

test('multi-imposter wrong votes continue at the ratio boundary', () => {
  const g = ballot(discuss(7,[0,1]), 2)
  assert.equal(g.phase,Phase.Elimination)
  assert.equal(ballot(next(g),3).winner, 'imposters')
  assert.equal(ballot(discuss(10,[0,1,2]),3).phase,Phase.Elimination)
})
