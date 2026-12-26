import { describe, expect, test } from 'vitest'
import { promptPacks, wordBombPacks } from '../../../src/content/prompts/word-bomb'
import { activePacks, activePlayers, bombWinner, drawFuse, fuseRange, initialSettings, leaders, newMatch,
  reducer, settingsError, tickBpm, type Action, type Match, type Settings } from '../../../src/games/word-bomb/logic'
import { historyKey, drawPrompt } from '../../../src/games/word-bomb/prompts'
import { loadSettings, storageKey } from '../../../src/games/word-bomb/useWordBomb'
import { readHistory } from '../../../src/shared/lib/bag'
import { seeded } from '../../../src/shared/lib/rng'

const players = ['Ana', 'Ben', 'Cris', 'Dina']
const bombSettings: Settings = { ...initialSettings, players, mode: 'bomb', strikes: 2 }
const quickSettings: Settings = { ...initialSettings, players: ['Ana', 'Ben', 'Cris'], mode: 'quick', goal: 'points', target: 3 }

const play = (match: Match, ...actions: Action[]) => actions.reduce(reducer, match)
const startBomb = (settings = bombSettings, first = 0) =>
  play(newMatch(settings), { type: 'start', first, prompt: 'A fruit' })
const light: Action = { type: 'light', fuse: 20000 }

describe('settings', () => {
  test('defaults are valid, play 18+ packs only once the gate is on and leave family-safe packs off', () => {
    expect(settingsError(initialSettings)).toBe('')
    expect(activePacks(initialSettings, false).some(p => p.audience === 'adult')).toBe(false)
    expect(activePacks(initialSettings, true).some(p => p.audience === 'adult')).toBe(true)
    expect(activePacks(initialSettings, true).some(p => p.offByDefault)).toBe(false)
  })

  test('player count, names and strikes are checked', () => {
    expect(settingsError({ ...bombSettings, players: ['A', 'B'] })).toMatch(/3 to 12/)
    expect(settingsError({ ...bombSettings, players: Array.from({ length: 13 }, (_, i) => 'P' + i) })).toMatch(/3 to 12/)
    expect(settingsError({ ...bombSettings, players: ['Ana', 'ana', 'Ben'] })).toMatch(/different/)
    expect(settingsError({ ...bombSettings, players: ['Ana', ' ', 'Ben'] })).toMatch(/name/)
    expect(settingsError({ ...bombSettings, strikes: 0 })).toMatch(/strikes/)
    expect(settingsError({ ...bombSettings, strikes: 6 })).toMatch(/strikes/)
  })

  test('18+ packs only play with the gate on', () => {
    const settings = { ...bombSettings, packs: { ...bombSettings.packs, bomb: ['party'] } }
    expect(activePacks(settings, false)).toHaveLength(0)
    expect(activePacks(settings, true).map(p => p.id)).toEqual(['party'])
  })

  test('the last setup is restored and unknown packs are dropped', () => {
    localStorage.setItem(storageKey, JSON.stringify({ ...bombSettings, packs: { bomb: ['letters', 'pinoy'], quick: ['quick'] } }))
    const loaded = loadSettings()
    expect(loaded.players).toEqual(players)
    expect(loaded.strikes).toBe(2)
    expect(loaded.packs.bomb).toEqual(['letters'])
    localStorage.setItem(storageKey, JSON.stringify({ ...bombSettings, players: ['solo'] }))
    expect(loadSettings()).toEqual(initialSettings)
  })
})

describe('bomb mode', () => {
  test('starting needs a prompt and valid settings', () => {
    expect(play(newMatch(bombSettings), { type: 'start', first: 0 }).phase).toBe('setup')
    expect(play(newMatch({ ...bombSettings, players: ['A'] }), { type: 'start', first: 0, prompt: 'x' }).phase).toBe('setup')
    const match = startBomb(bombSettings, 2)
    expect(match).toMatchObject({ phase: 'ready', holder: 2, prompt: 'A fruit', round: 1 })
  })

  test('the fuse must be within bounds', () => {
    expect(play(startBomb(), { type: 'light', fuse: 1000 }).phase).toBe('ready')
    expect(play(startBomb(), { type: 'light', fuse: 60000 }).phase).toBe('ready')
    expect(play(startBomb(), light)).toMatchObject({ phase: 'live', fuse: 20000 })
  })

  test('passing rotates through active players and the holder takes the strike', () => {
    let match = play(startBomb(), light, { type: 'pass' }, { type: 'pass' })
    expect(match.holder).toBe(2)
    match = play(match, { type: 'boom' })
    expect(match).toMatchObject({ phase: 'boom', struck: 2, strikes: [0, 0, 1, 0] })
    // The player who blew up starts the next round.
    match = play(match, { type: 'next', prompt: 'A color' })
    expect(match).toMatchObject({ phase: 'ready', holder: 2, round: 2, prompt: 'A color' })
  })

  test('players are eliminated at the strike limit and skipped when passing', () => {
    let match = play(startBomb(), light, { type: 'pass' }, { type: 'boom' }, { type: 'next', prompt: 'p' },
      light, { type: 'boom' })
    expect(match.strikes[1]).toBe(2)
    expect(activePlayers(match)).toEqual([0, 2, 3])
    // Ben is out, so Cris starts the next round, and passes go Cris → Dina → Ana → Cris.
    match = play(match, { type: 'next', prompt: 'q' })
    expect(match.holder).toBe(2)
    match = play(match, light, { type: 'pass' }, { type: 'pass' })
    expect(match.holder).toBe(0)
    match = play(match, { type: 'pass' })
    expect(match.holder).toBe(2)
  })

  test('the last player standing wins', () => {
    const settings = { ...bombSettings, players: ['Ana', 'Ben', 'Cris'], strikes: 1 }
    let match = play(startBomb(settings), light, { type: 'boom' })
    expect(bombWinner(match)).toBeUndefined()
    match = play(match, { type: 'next', prompt: 'p' })
    expect(match.holder).toBe(1)
    match = play(match, light, { type: 'boom' })
    expect(bombWinner(match)).toBe(2)
    // No prompt is needed to finish.
    match = play(match, { type: 'next' })
    expect(match.phase).toBe('results')
  })

  test('a round cannot continue without a prompt while players remain', () => {
    const match = play(startBomb(), light, { type: 'boom' })
    expect(play(match, { type: 'next' }).phase).toBe('boom')
  })

  test('wrong holder moves the strike', () => {
    let match = play(startBomb(), light, { type: 'pass' }, { type: 'boom' })
    expect(match.strikes).toEqual([0, 1, 0, 0])
    match = play(match, { type: 'blame', player: 3 })
    expect(match).toMatchObject({ struck: 3, holder: 3, strikes: [0, 0, 0, 1] })
    // Moving it twice keeps a single strike.
    match = play(match, { type: 'blame', player: 0 })
    expect(match.strikes).toEqual([1, 0, 0, 0])
    match = play(match, { type: 'next', prompt: 'p' })
    expect(match.holder).toBe(0)
  })

  test('wrong holder can undo an elimination and decide the winner', () => {
    const settings = { ...bombSettings, players: ['Ana', 'Ben', 'Cris'], strikes: 1 }
    let match = play(startBomb(settings), light, { type: 'boom' }, { type: 'next', prompt: 'p' },
      light, { type: 'boom' })
    expect(bombWinner(match)).toBe(2)
    // It was really Cris holding the phone, so Ben stays in and Cris is out.
    match = play(match, { type: 'blame', player: 2 })
    expect(activePlayers(match)).toEqual([1])
    expect(bombWinner(match)).toBe(1)
  })

  test('wrong holder ignores invalid targets', () => {
    const settings = { ...bombSettings, strikes: 1 }
    const match = play(startBomb(settings), light, { type: 'boom' }, { type: 'next', prompt: 'p' }, light, { type: 'boom' })
    expect(match.struck).toBe(1)
    for (const player of [1, 0, -1, 9, 1.5]) expect(play(match, { type: 'blame', player })).toBe(match)
    expect(play(startBomb(), { type: 'blame', player: 1 }).strikes).toEqual([0, 0, 0, 0])
  })
})

describe('quick three', () => {
  const startQuick = (settings = quickSettings, first = 0) => play(newMatch(settings), { type: 'start', first })
  const turn = (got: boolean): Action[] => [{ type: 'reveal', prompt: 'Name 3 fruits' }, { type: 'judge', got }]

  test('turns rotate and points go to the answering player', () => {
    let match = startQuick(quickSettings, 1)
    expect(match).toMatchObject({ phase: 'turn', holder: 1 })
    expect(play(match, { type: 'judge', got: true })).toBe(match)
    match = play(match, { type: 'reveal', prompt: 'Name 3 fruits' })
    expect(match).toMatchObject({ phase: 'answer', prompt: 'Name 3 fruits' })
    match = play(match, { type: 'judge', got: true })
    expect(match).toMatchObject({ phase: 'turn', holder: 2, scores: [0, 1, 0], turns: 1, last: { player: 1, got: true } })
    match = play(match, ...turn(false))
    expect(match).toMatchObject({ holder: 0, scores: [0, 1, 0], last: { player: 2, got: false } })
  })

  test('first to the target wins', () => {
    const round = [...turn(true), ...turn(false), ...turn(false)]
    const match = play(startQuick(), ...round, ...round, ...turn(true))
    expect(match.phase).toBe('results')
    expect(match.scores).toEqual([3, 0, 0])
    expect(leaders(match)).toEqual([0])
  })

  test('a fixed number of rounds gives everyone the same turns', () => {
    const settings: Settings = { ...quickSettings, goal: 'rounds', target: 2 }
    let match = startQuick(settings)
    for (let i = 0; i < 5; i++) match = play(match, ...turn(i % 2 === 0))
    expect(match.phase).toBe('turn')
    expect(match.round).toBe(2)
    match = play(match, ...turn(true))
    expect(match.phase).toBe('results')
    expect(match.scores).toEqual([1, 1, 2])
    expect(leaders(match)).toEqual([2])
  })

  test('ties share the lead', () => {
    const settings: Settings = { ...quickSettings, goal: 'rounds', target: 1 }
    const match = play(startQuick(settings), ...turn(true), ...turn(true), ...turn(false))
    expect(match.phase).toBe('results')
    expect(leaders(match)).toEqual([0, 1])
  })
})

describe('fuse', () => {
  test('a seeded fuse is always within 15–45 seconds', () => {
    const random = seeded(7)
    const fuses = Array.from({ length: 2000 }, () => drawFuse(random))
    expect(Math.min(...fuses)).toBeGreaterThanOrEqual(fuseRange[0])
    expect(Math.max(...fuses)).toBeLessThanOrEqual(fuseRange[1])
    // It actually spreads across the range.
    expect(Math.min(...fuses)).toBeLessThan(17000)
    expect(Math.max(...fuses)).toBeGreaterThan(43000)
  })

  test('the same seed gives the same fuse', () => {
    expect(drawFuse(seeded(42))).toBe(drawFuse(seeded(42)))
    expect(drawFuse(() => 0)).toBe(15000)
    expect(drawFuse(() => .9999999)).toBe(45000)
  })

  test('ticking speeds up as the fuse burns', () => {
    const tempos = [0, .25, .5, .75, 1].map(tickBpm)
    for (let i = 1; i < tempos.length; i++) expect(tempos[i]!).toBeGreaterThan(tempos[i - 1]!)
    expect(tickBpm(-1)).toBe(tickBpm(0))
    expect(tickBpm(2)).toBe(tickBpm(1))
  })
})

describe('prompts', () => {
  test('content has over 360 unique prompts with 18+ packs marked', () => {
    const total = wordBombPacks.reduce((n, p) => n + p.prompts.length, 0)
    expect(total).toBeGreaterThanOrEqual(360)
    for (const pack of wordBombPacks) expect(new Set(pack.prompts).size).toBe(pack.prompts.length)
    expect(new Set(wordBombPacks.map(p => p.id)).size).toBe(wordBombPacks.length)
    expect(wordBombPacks.filter(p => p.audience === 'adult').length).toBeGreaterThan(0)
    for (const prompt of promptPacks.quick.flatMap(p => p.prompts)) expect(prompt).toMatch(/^Name 3 /)
  })

  test('a pack never repeats until every prompt has been drawn', () => {
    const pack = promptPacks.bomb[0]!
    const random = seeded(3)
    const seen = Array.from({ length: pack.prompts.length }, () => drawPrompt([pack], random))
    expect(new Set(seen).size).toBe(pack.prompts.length)
    expect(readHistory(historyKey(pack.id))).toHaveLength(pack.prompts.length)
    // The bag starts over, but not with the prompt just played.
    const last = seen.at(-1)
    const next = drawPrompt([pack], random, last)
    expect(next).not.toBe(last)
    expect(readHistory(historyKey(pack.id))).toEqual([next])
  })

  test('history survives across draws and is kept per pack', () => {
    const [a, b] = promptPacks.bomb
    const random = seeded(11)
    const drawn = Array.from({ length: a!.prompts.length + b!.prompts.length }, () => drawPrompt([a!, b!], random))
    expect(new Set(drawn).size).toBe(drawn.length)
    expect(readHistory('word-bomb.' + a!.id)).toHaveLength(a!.prompts.length)
    expect(readHistory('word-bomb.' + b!.id)).toHaveLength(b!.prompts.length)
  })

  test('no packs means no prompt', () => {
    expect(drawPrompt([])).toBeUndefined()
  })
})
