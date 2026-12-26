import { describe, expect, test } from 'vitest'
import { mostLikelyPacks } from '../../../src/content/prompts/most-likely'
import { activePacks, awards, ballotOptions, initialSettings, leaders, newMatch, reducer, settingsError, tally,
  visiblePacks, type Action, type Match, type Settings } from '../../../src/games/most-likely/logic'
import { drawPrompt, historyKey } from '../../../src/games/most-likely/prompts'
import { loadSettings, storageKey } from '../../../src/games/most-likely/useMostLikely'
import { readHistory } from '../../../src/shared/lib/bag'
import { seeded } from '../../../src/shared/lib/rng'

const players = ['Ana', 'Ben', 'Cris', 'Dina']
const pointSettings: Settings = { ...initialSettings, players, mode: 'point', rounds: 10 }
const voteSettings: Settings = { ...initialSettings, players, mode: 'vote', rounds: 10, selfVote: false }

const play = (match: Match, ...actions: Action[]) => actions.reduce(reducer, match)
const start = (settings: Settings, prompt = 'forget the pasalubong') => play(newMatch(settings), { type: 'start', prompt })
/** Every player votes in order, then the result is revealed. */
const voteRound = (match: Match, targets: number[]) => play(match, { type: 'go' },
  ...targets.flatMap((target): Action[] => [{ type: 'ready' }, { type: 'vote', target }]), { type: 'reveal' })

describe('settings', () => {
  test('defaults are valid, play the 18+ pack only once the gate is on and leave Family-safe off', () => {
    expect(settingsError(initialSettings)).toBe('')
    expect(activePacks(initialSettings, false).some(p => p.audience === 'adult')).toBe(false)
    expect(activePacks(initialSettings, true).some(p => p.audience === 'adult')).toBe(true)
    expect(activePacks(initialSettings, true).some(p => p.offByDefault)).toBe(false)
  })

  test('players, rounds and mode are checked', () => {
    expect(settingsError({ ...pointSettings, players: ['A', 'B'] })).toMatch(/3 to 12/)
    expect(settingsError({ ...pointSettings, players: Array.from({ length: 13 }, (_, i) => 'P' + i) })).toMatch(/3 to 12/)
    expect(settingsError({ ...pointSettings, players: ['Ana', 'ana', 'Ben'] })).toMatch(/different/)
    expect(settingsError({ ...pointSettings, players: ['Ana', ' ', 'Ben'] })).toMatch(/name/)
    expect(settingsError({ ...pointSettings, rounds: 7 })).toMatch(/prompts/)
    expect(settingsError({ ...pointSettings, rounds: 0 })).toBe('')
  })

  test('the last setup is restored and unknown packs are dropped', () => {
    localStorage.setItem(storageKey, JSON.stringify({ ...voteSettings, selfVote: true, packs: ['work', 'gone'] }))
    const loaded = loadSettings()
    expect(loaded).toMatchObject({ players, mode: 'vote', selfVote: true, packs: ['work'] })
    localStorage.setItem(storageKey, JSON.stringify({ ...voteSettings, players: ['solo'] }))
    expect(loadSettings()).toEqual(initialSettings)
  })
})

describe('18+ filtering', () => {
  test('the adult pack is hidden and unplayable until the gate is on', () => {
    expect(visiblePacks(false).some(p => p.audience === 'adult')).toBe(false)
    expect(visiblePacks(true).some(p => p.audience === 'adult')).toBe(true)
    const settings = { ...pointSettings, packs: ['after-dark'] }
    expect(activePacks(settings, false)).toHaveLength(0)
    expect(activePacks(settings, true).map(p => p.id)).toEqual(['after-dark'])
  })

  test('drawing with the gate off never returns an adult prompt', () => {
    const adult = new Set(mostLikelyPacks.filter(p => p.audience === 'adult').flatMap(p => p.prompts))
    const packs = activePacks({ ...pointSettings, packs: mostLikelyPacks.map(p => p.id) }, false)
    const random = seeded(3)
    for (let i = 0; i < 200; i++) expect(adult.has(drawPrompt(packs, random)!)).toBe(false)
  })
})

describe('prompt draws', () => {
  test('no prompt repeats until its pack is used up, and history survives', () => {
    const pack = mostLikelyPacks.find(p => p.id === 'work')!
    const random = seeded(11)
    const drawn = Array.from({ length: pack.prompts.length }, () => drawPrompt([pack], random)!)
    expect(new Set(drawn).size).toBe(pack.prompts.length)
    expect(readHistory(historyKey('work'))).toHaveLength(pack.prompts.length)
    // The next draw starts a new cycle without repeating the last prompt played.
    const next = drawPrompt([pack], random, drawn.at(-1))
    expect(next).not.toBe(drawn.at(-1))
    expect(readHistory(historyKey('work'))).toEqual([next])
  })

  test('nothing to draw from gives undefined', () => {
    expect(drawPrompt([])).toBeUndefined()
  })
})

describe('point mode', () => {
  test('start, count down, record a winner', () => {
    expect(play(newMatch(pointSettings), { type: 'start', prompt: '' }).phase).toBe('setup')
    let match = start(pointSettings)
    expect(match).toMatchObject({ phase: 'prompt', round: 1, prompt: 'forget the pasalubong' })
    match = play(match, { type: 'swap', prompt: 'cry at a teleserye finale' }, { type: 'go' })
    expect(match.phase).toBe('point')
    match = play(match, { type: 'record', winners: [2] })
    expect(match.phase).toBe('result')
    expect(match.results).toEqual([{ prompt: 'cry at a teleserye finale', winners: [2], counts: null }])
  })

  test('a tie records every tied player; skipping records nobody', () => {
    const tied = play(start(pointSettings), { type: 'go' }, { type: 'record', winners: [3, 1] })
    expect(tied.results[0]!.winners).toEqual([1, 3])
    const skipped = play(start(pointSettings), { type: 'go' }, { type: 'record', winners: [] })
    expect(skipped.results[0]!.winners).toEqual([])
  })

  test('bad records are ignored', () => {
    const pointing = play(start(pointSettings), { type: 'go' })
    expect(play(pointing, { type: 'record', winners: [4] })).toBe(pointing)
    expect(play(pointing, { type: 'record', winners: [1, 1] })).toBe(pointing)
    expect(play(start(pointSettings), { type: 'record', winners: [1] }).phase).toBe('prompt')
  })

  test('the match ends after the set number of prompts', () => {
    let match = start({ ...pointSettings, rounds: 10 })
    for (let i = 0; i < 10; i++) {
      match = play(match, { type: 'go' }, { type: 'record', winners: [i % 4] })
      match = play(match, { type: 'next', prompt: 'prompt ' + (i + 1) })
    }
    expect(match.phase).toBe('awards')
    expect(match.results).toHaveLength(10)
  })

  test('endless keeps going until someone ends it', () => {
    let match = start({ ...pointSettings, rounds: 0 })
    for (let i = 0; i < 25; i++)
      match = play(match, { type: 'go' }, { type: 'record', winners: [0] }, { type: 'next', prompt: 'p' + i })
    expect(match).toMatchObject({ phase: 'prompt', round: 26 })
    match = play(match, { type: 'go' }, { type: 'record', winners: [0] }, { type: 'finish' })
    expect(match.phase).toBe('awards')
  })
})

describe('phone vote mode', () => {
  test('ballots pass round the circle and stay hidden until reveal', () => {
    let match = play(start(voteSettings), { type: 'go' })
    expect(match).toMatchObject({ phase: 'handoff', voter: 0, votes: [] })
    match = play(match, { type: 'ready' }, { type: 'vote', target: 2 })
    expect(match).toMatchObject({ phase: 'handoff', voter: 1 })
    expect(match.results).toHaveLength(0)
    match = play(match, { type: 'ready' }, { type: 'vote', target: 2 }, { type: 'ready' }, { type: 'vote', target: 0 },
      { type: 'ready' }, { type: 'vote', target: 2 })
    expect(match.phase).toBe('counted')
    expect(match.results).toHaveLength(0)
    match = play(match, { type: 'reveal' })
    expect(match.phase).toBe('result')
    expect(match.votes).toEqual([])
    expect(match.results[0]).toEqual({ prompt: 'forget the pasalubong', winners: [2], counts: [1, 0, 3, 0] })
  })

  test('a tie shares the win', () => {
    const match = voteRound(start(voteSettings), [1, 0, 0, 1])
    expect(match.results[0]).toMatchObject({ winners: [0, 1], counts: [2, 2, 0, 0] })
  })

  test('self-votes only count when setup allows them', () => {
    const balloting = play(start(voteSettings), { type: 'go' }, { type: 'ready' })
    expect(ballotOptions(voteSettings, 0)).toEqual([1, 2, 3])
    expect(play(balloting, { type: 'vote', target: 0 })).toBe(balloting)
    const open = { ...voteSettings, selfVote: true }
    expect(ballotOptions(open, 0)).toEqual([0, 1, 2, 3])
    const self = play(start(open), { type: 'go' }, { type: 'ready' }, { type: 'vote', target: 0 })
    expect(self.votes).toEqual([0])
  })

  test('votes outside a ballot or for unknown players are ignored', () => {
    const handoff = play(start(voteSettings), { type: 'go' })
    expect(play(handoff, { type: 'vote', target: 1 })).toBe(handoff)
    const ballot = play(handoff, { type: 'ready' })
    expect(play(ballot, { type: 'vote', target: 9 })).toBe(ballot)
    expect(play(ballot, { type: 'reveal' })).toBe(ballot)
    // Point-mode records do not apply to phone votes.
    expect(play(ballot, { type: 'record', winners: [1] })).toBe(ballot)
  })

  test('tally and leaders', () => {
    expect(tally([1, 1, 2], 4)).toEqual([0, 2, 1, 0])
    expect(leaders([0, 2, 2, 1])).toEqual([1, 2])
    expect(leaders([0, 0, 0])).toEqual([])
  })
})

describe('awards', () => {
  test('each player gets their most-won prompt, and ties are shared', () => {
    let match = start({ ...voteSettings, rounds: 0 }, 'forget the pasalubong')
    match = voteRound(match, [2, 2, 0, 2]) // Cris wins outright, 3 votes
    match = play(match, { type: 'next', prompt: 'cry at a teleserye finale' })
    match = voteRound(match, [1, 0, 0, 1]) // Ana and Ben tie
    match = play(match, { type: 'next', prompt: 'sleep through three alarms' })
    match = voteRound(match, [1, 3, 1, 1]) // Ben wins outright
    match = play(match, { type: 'finish' })
    const { list, top } = awards(match)
    expect(top).toEqual([1])
    const by = Object.fromEntries(list.map(a => [players[a.player]!, a]))
    expect(by.Ben).toMatchObject({ wins: 2, votes: 5, title: 'sleep through three alarms', sharedWith: [] })
    expect(by.Ana).toMatchObject({ wins: 1, votes: 3, title: 'cry at a teleserye finale', sharedWith: [1] })
    expect(by.Cris).toMatchObject({ wins: 1, votes: 3, title: 'forget the pasalubong' })
    expect(by.Dina).toMatchObject({ wins: 0, votes: 1, title: null })
    expect(list.map(a => a.player)).toEqual([1, 0, 2, 3])
  })

  test('players level on wins share the crown', () => {
    let match = start(pointSettings)
    match = play(match, { type: 'go' }, { type: 'record', winners: [0] }, { type: 'next', prompt: 'b' })
    match = play(match, { type: 'go' }, { type: 'record', winners: [2, 3] }, { type: 'finish' })
    const { top, list } = awards(match)
    expect(top).toEqual([0, 2, 3])
    expect(list.find(a => a.player === 3)).toMatchObject({ title: 'b', sharedWith: [2] })
  })

  test('a prompt won more than once beats one-off wins', () => {
    let match = start({ ...pointSettings, rounds: 0 }, 'a')
    for (const prompt of ['b', 'a', 'c']) match = play(match, { type: 'go' }, { type: 'record', winners: [0] }, { type: 'next', prompt })
    match = play(match, { type: 'go' }, { type: 'record', winners: [0] }, { type: 'finish' })
    expect(awards(match).list[0]).toMatchObject({ player: 0, wins: 4, title: 'a' })
  })

  test('nobody wins anything', () => {
    const match = play(start(pointSettings), { type: 'go' }, { type: 'record', winners: [] }, { type: 'finish' })
    expect(awards(match).top).toEqual([])
  })
})
