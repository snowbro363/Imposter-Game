import { describe, expect, test } from 'vitest'
import { dealRound, defaults, gameReducer, initialGame } from '../../../src/games/imposter/logic/reducer'
import { Phase, type Game, type Settings } from '../../../src/games/imposter/logic/types'

const next = (g: Game) => gameReducer(g, { type: 'next' })
const vote = (g: Game, target: number) => gameReducer(g, { type: 'vote', target })
const record = (g: Game, target: number | null, tied?: number[]) =>
  gameReducer(g, { type: 'inPersonResult', target, ...(tied && { tied }) })
const names = (size: number) => Array.from({ length: size }, (_, i) => 'P' + i)

/** Start a round with fixed imposters and run it to the first discussion. */
function discuss(size: number, spies: number[], patch: Partial<Settings> = {}) {
  const settings = { ...defaults, names: names(size), imposters: spies.length, ...patch }
  let g = gameReducer(initialGame(settings), { type: 'start', deal: { ...dealRound(settings).deal, spies } })
  while (g.phase !== Phase.Discuss) g = next(g)
  return g
}

/** From a Handoff, cast phone votes: `targets[i]` is the vote of the i-th active player. */
function phoneVotes(g: Game, targets: number[]) {
  expect(g.phase).toBe(Phase.Handoff)
  for (const target of targets) {
    g = vote(next(g), target)
  }
  expect(g.phase).toBe(Phase.Count)
  return next(g)
}

describe('phone revote', () => {
  // Players 0–5, imposter 0. Votes: 0→1, 1→0, 2→0, 3→1, 4→2, 5→3 tie 0 and 1 on two votes each.
  const tied = () => phoneVotes(next(discuss(6, [0])), [1, 0, 0, 1, 2, 3])

  test('a tie starts one revote limited to the tied players', () => {
    const g = tied()
    expect(g.phase).toBe(Phase.Tie)
    expect(g.revote).toEqual([0, 1])
    expect(g.winner).toBeNull()
    expect(g.ballots).toEqual([{ counts: [2, 2, 1, 1, 0, 0] }])
    const handoff = next(g)
    expect(handoff.phase).toBe(Phase.Handoff)
    expect(handoff.turn).toBe(0)
    expect(handoff.active).toEqual([0, 1, 2, 3, 4, 5])
    expect(handoff.tally).toEqual([0, 0, 0, 0, 0, 0])
  })

  test('only tied players are candidates, nobody votes for themselves, and everyone active votes', () => {
    let g = next(next(tied()))
    expect(g.phase).toBe(Phase.Vote)
    // Voter 0 is tied: they cannot vote for themselves, or for an untied player.
    expect(vote(g, 0)).toBe(g)
    expect(vote(g, 2)).toBe(g)
    g = vote(g, 1)
    for (const target of [0, 0, 0, 0]) g = vote(next(g), target)
    expect(g.phase).toBe(Phase.Handoff)
    g = vote(next(g), 1)
    expect(g.phase).toBe(Phase.Count)
    const caught = next(g)
    expect(caught.phase).toBe(Phase.Guess)
    expect(caught.eliminated).toBe(0)
    expect(caught.revote).toBeNull()
    expect(caught.ballots).toEqual([{ counts: [2, 2, 1, 1, 0, 0] }, { counts: [4, 2, 0, 0, 0, 0], revote: true }])
  })

  test('a revote that eliminates a crew member ends the round as usual', () => {
    const g = phoneVotes(next(tied()), [1, 0, 1, 1, 1, 1])
    expect(g.phase).toBe(Phase.Results)
    expect(g.outcome).toBe('innocent')
    expect(g.eliminated).toBe(1)
    expect(g.winner).toBe('imposters')
  })

  test('a second tie gives the imposters the win', () => {
    const g = phoneVotes(next(tied()), [1, 0, 0, 1, 1, 0])
    expect(g.phase).toBe(Phase.Results)
    expect(g.outcome).toBe('tie')
    expect(g.winner).toBe('imposters')
    expect(g.revote).toBeNull()
    expect(g.ballots).toHaveLength(2)
    expect(g.ballots[1]).toEqual({ counts: [3, 3, 0, 0, 0, 0], revote: true })
  })

  test('the Imposters win rule ends the round on the first tie', () => {
    const g = phoneVotes(next(discuss(6, [0], { tieRule: 'imposters' })), [1, 0, 0, 1, 2, 3])
    expect(g.phase).toBe(Phase.Results)
    expect(g.outcome).toBe('tie')
    expect(g.winner).toBe('imposters')
    expect(g.ballots).toEqual([{ counts: [2, 2, 1, 1, 0, 0] }])
  })

  test('a three-way tie revotes among all three', () => {
    // 0→1, 1→2, 2→0 with 3 players.
    const g = phoneVotes(next(discuss(3, [0])), [1, 2, 0])
    expect(g.revote).toEqual([0, 1, 2])
  })

  test('the revote can switch to in person at the first handoff and keeps the tied players', () => {
    const handoff = next(tied())
    const group = gameReducer(handoff, { type: 'switchVoting' })
    expect(group.phase).toBe(Phase.InPerson)
    expect(group.revote).toEqual([0, 1])
    expect(record(group, 2)).toBe(group)
    const caught = record(group, 0)
    expect(caught.phase).toBe(Phase.Guess)
    expect(caught.ballots.at(-1)).toEqual({ inPerson: 0, revote: true })
  })

  test('after an elimination a later tie gets its own revote', () => {
    // Imposters 0 and 2 in 7 players. First vote out 0 (caught), skip guess, discuss again.
    let g = phoneVotes(next(discuss(7, [0, 2])), [1, 0, 0, 0, 0, 0, 0])
    g = gameReducer(g, { type: 'guess', value: '' })
    expect(g.phase).toBe(Phase.Elimination)
    g = next(next(g))
    // Active: 1–6. Votes: 1→2, 2→1, 3→2, 4→1, 5→6, 6→5 tie 1 and 2.
    g = phoneVotes(g, [2, 1, 2, 1, 6, 5])
    expect(g.phase).toBe(Phase.Tie)
    expect(g.revote).toEqual([1, 2])
  })
})

describe('in-person revote', () => {
  const group = (patch: Partial<Settings> = {}) => next(discuss(6, [0], { inPerson: true, ...patch }))

  test('a tie between named players starts a revote limited to them', () => {
    const g = record(group(), null, [3, 1])
    expect(g.phase).toBe(Phase.Tie)
    expect(g.revote).toEqual([1, 3])
    expect(g.ballots).toEqual([{ inPerson: null, tied: [1, 3] }])
    const revote = next(g)
    expect(revote.phase).toBe(Phase.InPerson)
    expect(record(revote, 0)).toBe(revote)
    expect(record(revote, 9)).toBe(revote)
    const out = record(revote, 3)
    expect(out.phase).toBe(Phase.Results)
    expect(out.outcome).toBe('innocent')
    expect(out.ballots).toEqual([{ inPerson: null, tied: [1, 3] }, { inPerson: 3, revote: true }])
  })

  test('catching the imposter in the revote leads to the guess', () => {
    const caught = record(next(record(group(), null, [0, 4])), 0)
    expect(caught.phase).toBe(Phase.Guess)
    expect(gameReducer(caught, { type: 'guess', value: caught.deal.secret.word }).outcome).toBe('stolen')
  })

  test('a tie without names revotes among everyone still in', () => {
    const g = record(group(), null)
    expect(g.revote).toEqual([0, 1, 2, 3, 4, 5])
    expect(g.ballots).toEqual([{ inPerson: null }])
  })

  test('invalid tie lists are ignored', () => {
    const g = group()
    for (const tied of [[1], [1, 1], [1, 9], []]) expect(record(g, null, tied)).toBe(g)
    expect(record(g, 2, [1, 2])).toBe(g)
  })

  test('a second tie gives the imposters the win', () => {
    const g = record(next(record(group(), null, [1, 2])), null)
    expect(g.phase).toBe(Phase.Results)
    expect(g.outcome).toBe('tie')
    expect(g.winner).toBe('imposters')
    expect(g.ballots).toEqual([{ inPerson: null, tied: [1, 2] }, { inPerson: null, revote: true }])
  })

  test('the Imposters win rule ends the round on the first tie', () => {
    const g = record(group({ tieRule: 'imposters' }), null, [1, 2])
    expect(g.winner).toBe('imposters')
    expect(g.outcome).toBe('tie')
  })

  test('the in-person revote can switch to phone voting', () => {
    const tie = next(record(group(), null, [1, 2]))
    const phone = gameReducer(tie, { type: 'switchVoting' })
    expect(phone.phase).toBe(Phase.Handoff)
    expect(phone.revote).toEqual([1, 2])
    const result = phoneVotes(phone, [1, 2, 1, 1, 1, 1])
    expect(result.eliminated).toBe(1)
    expect(result.ballots.at(-1)).toEqual({ counts: [0, 5, 1, 0, 0, 0], revote: true })
  })
})
