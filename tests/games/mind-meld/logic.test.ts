import { describe, expect, test } from 'vitest'
import { starterPacks } from '../../../src/content/prompts/mind-meld'
import { activePacks, awards, chainSteps, chainText, drawOrder, initialSettings, maxAttempts, newMatch, pairStats,
  playerTotals, pointsFor, reducer, roundRobin, schedule, settingsError, visiblePacks, type Action, type Match,
  type Settings, type Turn } from '../../../src/games/mind-meld/logic'
import { drawStarter, historyKey } from '../../../src/games/mind-meld/prompts'
import { setupError, turnCount } from '../../../src/games/mind-meld/Setup'
import { loadSettings, storageKey } from '../../../src/games/mind-meld/useMindMeld'
import { readHistory } from '../../../src/shared/lib/bag'
import { seeded } from '../../../src/shared/lib/rng'

const names = (n: number) => Array.from({ length: n }, (_, i) => 'P' + i)
const settings = (n: number, patch: Partial<Settings> = {}): Settings => ({ ...initialSettings, players: names(n), ...patch })
const identity = (n: number) => Array.from({ length: n }, (_, i) => i)
const play = (match: Match, ...actions: Action[]) => actions.reduce(reducer, match)
const start = (s: Settings, starter = 'Beach') => play(newMatch(s), { type: 'start', order: identity(s.players.length), starter })
/** Run the current pair to a result: misses, then an optional match. */
function runTurn(match: Match, tries: number, matched = true): Match {
  let m = match
  for (let i = 1; i <= tries; i++) {
    m = play(m, { type: 'go' }, { type: 'said' }, { type: 'judge', matched: matched && i === tries })
  }
  return m
}
const pairsOf = (turns: Pick<Turn, 'a' | 'b'>[]) => turns.map(t => [Math.min(t.a, t.b), Math.max(t.a, t.b)].join('-'))

describe('pair rotation', () => {
  test.each([2, 3, 4, 5, 6, 7, 8, 11, 12])('round-robin with %i players meets every pair exactly once', count => {
    const rounds = roundRobin(count)
    expect(rounds).toHaveLength(count % 2 ? count : count - 1)
    const all = pairsOf(rounds.flat().map(([a, b]) => ({ a, b })))
    expect(all).toHaveLength(count * (count - 1) / 2)
    expect(new Set(all).size).toBe(all.length)
    for (const round of rounds) {
      // Nobody plays twice in a round; on odd rosters exactly one player sits out.
      const seated = round.flat()
      expect(new Set(seated).size).toBe(seated.length)
      expect(seated).toHaveLength(count % 2 ? count - 1 : count)
    }
  })

  test('odd rosters give each player one round off', () => {
    const rounds = roundRobin(5)
    const sitters = rounds.map(round => identity(5).find(p => !round.flat().includes(p)))
    expect(new Set(sitters).size).toBe(5)
  })

  test('everyone mode plays every pair once; rounds mode repeats the rotation', () => {
    expect(schedule(settings(4), identity(4))).toHaveLength(6)
    expect(schedule(settings(5), identity(5))).toHaveLength(10)
    const twoRounds = schedule(settings(4, { pairing: 'rounds', rounds: 2 }), identity(4))
    expect(twoRounds).toHaveLength(4)
    expect(twoRounds.map(t => t.round)).toEqual([1, 1, 2, 2])
    // Two players in rounds mode replay their pair each round.
    expect(pairsOf(schedule(settings(2, { pairing: 'rounds', rounds: 3 }), [0, 1]))).toEqual(['0-1', '0-1', '0-1'])
    expect(turnCount(settings(12))).toBe(66)
    expect(turnCount(settings(5, { pairing: 'rounds', rounds: 1 }))).toBe(2)
  })

  test('the seating order changes who meets when, not who meets', () => {
    const order = drawOrder(6, seeded(3))
    expect([...order].sort()).toEqual(identity(6))
    const turns = schedule(settings(6), order)
    expect(new Set(pairsOf(turns)).size).toBe(15)
  })
})

describe('scoring', () => {
  test('fewer tries score more', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => pointsFor(n))).toEqual([5, 4, 3, 2, 2, 1, 1, 1, 1, 1])
    expect(pointsFor(3, false)).toBe(0)
    expect(pointsFor(0)).toBe(0)
    expect(pointsFor(11)).toBe(0)
  })

  test('a match moves to the scored screen and gives both partners the points', () => {
    const m = runTurn(start(settings(2)), 2)
    expect(m.phase).toBe('scored')
    expect(m.turns[0]!.matched).toBe(true)
    expect(playerTotals(m)).toEqual([4, 4])
  })

  test('try again goes back to the ready screen with the try counted', () => {
    const m = play(start(settings(2)), { type: 'go' }, { type: 'said' }, { type: 'judge', matched: false, words: [' milkshake ', 'Starbucks'] })
    expect(m.phase).toBe('ready')
    expect(m.turns[0]!.attempts).toEqual([{ words: ['milkshake', 'Starbucks'] }])
  })

  test('a pair gives up after the cap, which scores as a miss', () => {
    let m = runTurn(start(settings(2)), maxAttempts - 1, false)
    expect(m.phase).toBe('ready')
    m = runTurn(m, 1, false)
    expect(m.phase).toBe('scored')
    expect(m.turns[0]).toMatchObject({ done: true, matched: false })
    expect(m.turns[0]!.attempts).toHaveLength(maxAttempts)
    expect(playerTotals(m)).toEqual([0, 0])
  })

  test('giving up early counts the try just said', () => {
    const m = play(runTurn(start(settings(2)), 2, false), { type: 'go' }, { type: 'said' }, { type: 'giveUp' })
    expect(m.phase).toBe('scored')
    expect(m.turns[0]!.attempts).toHaveLength(3)
    expect(m.turns[0]!.matched).toBe(false)
  })

  test('actions out of phase are ignored', () => {
    const m = start(settings(2))
    expect(reducer(m, { type: 'said' })).toBe(m)
    expect(reducer(m, { type: 'judge', matched: true })).toBe(m)
    expect(reducer(m, { type: 'next' })).toBe(m)
    expect(reducer(newMatch(settings(2)), { type: 'start', order: [0, 0] })).toEqual(newMatch(settings(2)))
  })

  test('next moves through the schedule, then to results', () => {
    let m = start(settings(3))
    expect(m.turns).toHaveLength(3)
    expect(m.turns[0]!.starter).toBe('Beach')
    m = play(runTurn(m, 1), { type: 'next', starter: 'Rain' })
    expect(m).toMatchObject({ phase: 'ready', current: 1 })
    expect(m.turns[1]!.starter).toBe('Rain')
    m = play(runTurn(m, 3), { type: 'next', starter: 'Moon' }, { type: 'go' }, { type: 'said' }, { type: 'giveUp' }, { type: 'next' })
    expect(m.phase).toBe('results')
  })

  test('starter words stay off when the toggle is off', () => {
    const m = start(settings(2, { starter: false }), 'Beach')
    expect(m.turns[0]!.starter).toBe('')
  })
})

/** A finished 4-player match with known results, pair by pair. */
function finished(): Match {
  // Identity seating with 4 players: round 1 is 0-3, 1-2; round 2 is 0-2, 3-1; round 3 is 0-1, 2-3.
  let m = start(settings(4, { players: ['Ana', 'Ben', 'Cris', 'Dina'] }))
  const results: [number, boolean][] = [[1, true], [4, true], [2, true], [maxAttempts, false], [3, true], [7, true]]
  results.forEach(([tries, matched], i) => {
    m = runTurn(m, tries, matched)
    if (i < results.length - 1) m = play(m, { type: 'next', starter: 'Word ' + i })
  })
  return play(m, { type: 'next' })
}

describe('leaderboard and awards', () => {
  test('pair stats show best and average, best pair first', () => {
    const m = finished()
    expect(m.phase).toBe('results')
    const stats = pairStats(m)
    expect(stats[0]).toMatchObject({ a: 0, b: 3, best: 5, average: 5, plays: 1 })
    expect(stats.at(-1)).toMatchObject({ a: 1, b: 3, best: 0, average: 0, longest: maxAttempts })
    // 0-3: 5, 1-2: 2, 0-2: 4, 1-3: miss, 0-1: 3, 2-3: 1.
    expect(playerTotals(m)).toEqual([5 + 4 + 3, 2 + 0 + 3, 2 + 4 + 1, 5 + 0 + 1])
  })

  test('averages cover repeat pairs', () => {
    let m = start(settings(2, { pairing: 'rounds', rounds: 2 }))
    m = play(runTurn(m, 1), { type: 'next', starter: 'x' })
    m = play(runTurn(m, 3), { type: 'next' })
    expect(pairStats(m)[0]).toMatchObject({ plays: 2, best: 5, average: 4, points: 8, attempts: 4 })
  })

  test('titles go to the best pair, the most-tries pair, the top scorer and a first-try match', () => {
    const list = awards(finished())
    const byId = Object.fromEntries(list.map(a => [a.id, a]))
    expect(byId.twins!.players).toEqual([0, 3])
    expect(byId.twins!.title).toBe('Twin Brains')
    expect(byId.strangers!.players).toEqual([1, 3])
    expect(byId.strangers!.title).toBe('Total Strangers')
    expect(byId.strangers!.detail).toMatch(/Gave up after 10 tries/)
    expect(byId.reader!.players).toEqual([0])
    // The only first-try match belongs to the Twin Brains, so no extra title.
    expect(byId.oneShot).toBeUndefined()
  })

  test('a first-try match from another pair earns First Try', () => {
    let m = start(settings(4))
    // Both pairs match first try; the tie goes to 0-3, so 1-2 takes First Try.
    m = play(runTurn(m, 1), { type: 'next' })
    m = runTurn(m, 1)
    const list = awards(m)
    expect(list.find(a => a.id === 'twins')!.players).toEqual([0, 3])
    expect(list.find(a => a.id === 'oneShot')!.players).toEqual([1, 2])
  })

  test('one pair is never both Twin Brains and Total Strangers', () => {
    const m = runTurn(start(settings(2)), 6)
    const list = awards(m)
    expect(list.map(a => a.id)).toEqual(['twins', 'reader'])
  })

  test('nobody scoring means no Twin Brains or Mind Reader', () => {
    const m = play(start(settings(2)), { type: 'go' }, { type: 'said' }, { type: 'giveUp' })
    expect(awards(m)).toEqual([])
  })
})

describe('word chain recap', () => {
  const turn = (attempts: [string, string][], matched: boolean, starter = ''): Turn =>
    ({ round: 1, a: 0, b: 1, starter, attempts: attempts.map(words => ({ words })), matched, done: true })

  test('builds a chain from typed words and ends on the matched word', () => {
    const t = turn([['milkshake', 'Starbucks'], ['frappuccino', 'Frappuccino']], true)
    expect(chainSteps(t)).toEqual(['milkshake + Starbucks', 'frappuccino'])
    expect(chainText(t)).toBe('milkshake + Starbucks → frappuccino')
  })

  test('starts from the starter word and tolerates gaps', () => {
    const t = turn([['sand', 'sun'], ['', ''], ['', ''], ['wave', ''], ['surf', '']], true, 'Beach')
    expect(chainSteps(t)).toEqual(['Beach', 'sand + sun', '…', 'wave + ?', 'surf'])
  })

  test('a miss keeps both words of the last try', () => {
    expect(chainSteps(turn([['cat', 'dog']], false))).toEqual(['cat + dog'])
  })

  test('typed words reach the recap through the reducer', () => {
    let m = start(settings(2), 'Coffee')
    m = play(m, { type: 'go' }, { type: 'said' }, { type: 'judge', matched: false, words: ['milk', 'bean'] })
    m = play(m, { type: 'go' }, { type: 'said' }, { type: 'judge', matched: true, words: ['latte', 'latte'] })
    expect(chainText(m.turns[0]!)).toBe('Coffee → milk + bean → latte')
  })
})

describe('settings and starter packs', () => {
  test('defaults are valid and play 18+ packs only once the gate is on', () => {
    expect(settingsError(initialSettings)).toBe('')
    expect(activePacks(initialSettings, false).some(p => p.audience === 'adult')).toBe(false)
    expect(activePacks(initialSettings, true).some(p => p.audience === 'adult')).toBe(true)
  })

  test('player count and names are checked', () => {
    expect(settingsError(settings(1))).toMatch(/2 to 12/)
    expect(settingsError(settings(13))).toMatch(/2 to 12/)
    expect(settingsError(settings(2, { players: ['Ana', 'ana'] }))).toMatch(/different/)
    expect(settingsError(settings(2, { rounds: 4 }))).toMatch(/rounds/)
  })

  test('the 18+ pack only shows and plays with the gate on', () => {
    const adult = starterPacks.filter(p => p.audience === 'adult')
    expect(adult).toHaveLength(1)
    expect(visiblePacks(false).some(p => p.audience === 'adult')).toBe(false)
    expect(visiblePacks(true)).toHaveLength(starterPacks.length)
    const s = settings(2, { packs: [adult[0]!.id] })
    expect(activePacks(s, false)).toHaveLength(0)
    expect(setupError(s, false)).toMatch(/starter pack/)
    expect(setupError(s, true)).toBe('')
    // Without starter words no pack is needed.
    expect(setupError({ ...s, starter: false }, false)).toBe('')
  })

  test('the decks hold about 150 unique starter words', () => {
    const all = starterPacks.flatMap(p => p.prompts)
    expect(all.length).toBeGreaterThanOrEqual(140)
    expect(new Set(all.map(w => w.toLowerCase())).size).toBe(all.length)
    expect(starterPacks.map(p => p.id)).toEqual(['general', 'pinoy', 'pop', 'after-dark'])
  })

  test('starter words do not repeat until a pack runs out', () => {
    const pack = starterPacks[0]!
    const random = seeded(7)
    const drawn = pack.prompts.map(() => drawStarter([pack], random))
    expect(new Set(drawn).size).toBe(pack.prompts.length)
    expect(readHistory(historyKey(pack.id))).toHaveLength(pack.prompts.length)
    expect(drawStarter([], random)).toBeUndefined()
  })

  test('the last setup is restored and unknown packs are dropped', () => {
    localStorage.setItem(storageKey, JSON.stringify({ ...settings(3), pairing: 'rounds', rounds: 3, packs: ['pinoy', 'gone'] }))
    const loaded = loadSettings()
    expect(loaded).toMatchObject({ players: names(3), pairing: 'rounds', rounds: 3, packs: ['pinoy'] })
    localStorage.setItem(storageKey, JSON.stringify({ ...settings(3), players: ['solo'] }))
    expect(loadSettings()).toEqual(initialSettings)
  })
})
