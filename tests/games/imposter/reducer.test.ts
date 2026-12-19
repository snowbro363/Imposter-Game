import { test } from 'vitest'
import assert from 'node:assert/strict'
import { categories, categoryGroups } from '../../../src/content/words'
import { dealRound, defaults, emptyHistory, gameReducer, initialGame, maxSpies, spyCount, validate } from '../../../src/games/imposter/logic/reducer'
import { Phase, type Game, type Settings } from '../../../src/games/imposter/logic/types'
import { shuffle } from '../../../src/shared/lib/shuffle'

const next = (game: Game) => gameReducer(game, { type: 'next' })
const guess = (game: Game, value: string) => gameReducer(game, { type: 'guess', value })
const names = (size: number) => Array.from({ length: size }, (_, i) => 'P' + i)

function start(size: number, spies: number[], patch: Partial<Settings> = {}) {
  const settings = { ...defaults, names: names(size), imposters: spies.length, loops: 2, ...patch }
  const deal = { ...dealRound(settings).deal, spies }
  return gameReducer(initialGame(settings), { type: 'start', deal })
}

function discuss(size: number, spies: number[], patch: Partial<Settings> = {}) {
  let g = start(size, spies, patch)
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

test('the bank is grouped, alphabetical and free of duplicate answers', () => {
  assert.ok(categories.length >= 20)
  assert.equal(new Set(categories.map(c => c.id)).size, categories.length)
  const answers = new Set<string>()
  for (const group of categoryGroups) {
    const labels = group.categories.map(c => c.name)
    assert.deepEqual(labels, [...labels].sort((a, b) => a.localeCompare(b, 'en')), group.name)
  }
  for (const c of categories) {
    assert.ok(c.words.length >= 50, c.name)
    const list = c.words.map(e => e.word)
    assert.deepEqual(list, [...list].sort((a, b) => a.localeCompare(b, 'en')), c.name)
    for (const { word, hint } of c.words) {
      const key = word.toLowerCase().replace(/[^\p{Letter}\p{Number}]/gu, '')
      assert.ok(key && !answers.has(key), word)
      answers.add(key)
      assert.ok(hint.trim() && hint.trim().split(/\s+/).length <= 4, word)
      assert.ok(!hint.toLowerCase().includes(word.toLowerCase()), word)
    }
  }
  assert.equal(categories.flatMap(c => c.words).find(e => e.word === 'Flower')?.hint, 'Grows in a garden')
})

test('every category deals from its own pool, including the first and last word', () => {
  for (const category of categories) {
    const settings = { ...defaults, categories: [category.id] }
    assert.equal(validate(settings), '')
    for (const random of [0, 0.99999]) {
      const { deal } = dealRound(settings, emptyHistory, undefined, () => random)
      assert.equal(deal.category, category.id)
      assert.equal(deal.secret, category.words.at(random === 0 ? 0 : -1))
    }
  }
})

test('Fisher–Yates swaps including index zero without mutating input', () => {
  const original = [1,2,3,4]
  assert.deepEqual(shuffle(original, () => 0), [2,3,4,1])
  assert.deepEqual(shuffle(original, () => .999), original)
  assert.deepEqual(original, [1,2,3,4])
})

test('settings enforce names, categories, time and minority limits', () => {
  for (const patch of [{ names: ['a','b',' A '] }, { names: ['a','b',' '] }, { categories: [] },
    { minutes: '' }, { minutes: '61' }, { loops: 4 }, { imposters: 3 }, { imposters: 0 },
    { difficulty: 'expert' }, { hints: 'loud' }, { taglish: 'yes' }, { tieRule: 'coin' }]) {
    assert.ok(validate({ ...defaults, ...patch } as Settings))
  }
  assert.equal(validate(defaults), '')
})

test('deals assign unique imposters and a crew member starts the clue order for all group sizes', () => {
  for (let size = 3; size <= 12; size++) {
    const s = { ...defaults, names: names(size), categories: ['nature'] }
    assert.equal(spyCount(s), size <= 6 ? 1 : 2)
    for (const imposters of [null, maxSpies(size)]) {
      const settings = { ...s, imposters }
      const first = dealRound(settings, emptyHistory, undefined, () => .5)
      const { deal } = first
      assert.equal(deal.category, 'nature')
      assert.equal(new Set(deal.spies).size, spyCount(settings))
      assert.ok(!deal.spies.includes(deal.order[0]!))
      assert.deepEqual(deal.order, s.names.map((_, i) => (i + deal.order[0]!) % size))
      const replay = dealRound(settings, first, deal, () => .5).deal
      assert.notEqual(deal.secret.word, replay.secret.word)
      assert.notDeepEqual(new Set(deal.spies), new Set(replay.spies))
      assert.ok(!replay.spies.includes(replay.order[0]!))
    }
  }
})

test('crew catches a single imposter, awards points once and replays', () => {
  const caught = ballot(discuss(3,[1]), 1)
  assert.equal(caught.phase, Phase.Guess)
  const g = guess(caught, '')
  assert.equal(g.phase, Phase.Results)
  assert.equal(g.winner, 'crew')
  assert.deepEqual(g.score, { crew: 1, imposters: 0, points: { p0: 1, p1: 0, p2: 1 } })
  assert.equal(guess(g, caught.deal.secret.word), g)
  const replay = gameReducer(g, { type: 'start', deal: dealRound(g.settings, emptyHistory, g.deal).deal })
  assert.equal(replay.phase, Phase.Reveal)
  assert.deepEqual(replay.ballots, [])
  assert.equal(replay.score, g.score)
})

test('tie (with the Imposters win rule) and wrong single-imposter vote award imposters', () => {
  const g = discuss(5, [0], { tieRule: 'imposters' })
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

const switchVoting = (g: Game) => gameReducer(g, { type: 'switchVoting' })
const record = (g: Game, target: number | null) => gameReducer(g, { type: 'inPersonResult', target })

test('in-person mode skips handoffs, preserves last chances and never invents counts', () => {
  const discussion = discuss(6, [0, 2])
  const first = next({ ...discussion, settings: { ...discussion.settings, inPerson: true } })
  assert.equal(first.phase, Phase.InPerson)
  assert.equal(record(first, 9), first)
  const caught = record(first, 0)
  assert.equal(caught.phase, Phase.Guess)
  assert.equal(record(caught, 0), caught)
  assert.equal(guess(caught, caught.deal.secret.word).outcome, 'stolen')
  const second = next(next(guess(caught, '')))
  assert.equal(second.phase, Phase.InPerson)
  assert.equal(record(second, 0), second)
  const results = guess(record(second, 2), '')
  assert.equal(results.winner, 'crew')
  assert.equal(results.score.crew, 1)
  assert.deepEqual(results.ballots, [{ inPerson: 0 }, { inPerson: 2 }])
  assert.equal(record(results, null), results)
})

test('first handoff can switch modes, but a private vote locks the ballot', () => {
  const handoff = next(discuss(3, [1], { tieRule: 'imposters' }))
  const group = switchVoting(handoff)
  assert.equal(group.phase, Phase.InPerson)
  assert.equal(record(group, null).outcome, 'tie')
  assert.equal(record(group, null).winner, 'imposters')
  assert.equal(record(group, 0).winner, 'imposters')
  const phone = switchVoting(group)
  assert.deepEqual(phone, handoff)
  const voted = gameReducer(next(phone), { type: 'vote', target: 1 })
  assert.equal(switchVoting(voted), voted)
  assert.equal(record(voted, 0), voted)
})

test('a one-time in-person decision can be followed by a phone tally', () => {
  const first = switchVoting(next(discuss(7, [0, 1])))
  const remaining = record(first, 2)
  assert.equal(remaining.phase, Phase.Elimination)
  const result = ballot(next(remaining), 3)
  assert.equal(result.winner, 'imposters')
  assert.deepEqual(result.ballots, [{ inPerson: 2 }, { counts: [0,0,0,5,1,0,0] }])
})
