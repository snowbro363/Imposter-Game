import { starterPacks } from '../../content/prompts/mind-meld'
import type { PromptPack } from '../../content/schema'
import { shuffle } from '../../shared/lib/shuffle'
import type { Random } from '../../shared/lib/rng'

/**
 * Mind Meld rules. Two players count down together and say a word at the same moment. If the words
 * differ, both look for a word that links the two and try again, until they say the same word or
 * run out of tries. The reducer is pure: random draws (seating order, starter words) arrive in actions.
 */

/** `everyone`: each player partners every other player once. `rounds`: a set number of rounds. */
export type Pairing = 'everyone' | 'rounds'

export interface Settings {
  players: string[]
  pairing: Pairing
  /** Rounds to play when pairing is `rounds`. Everyone plays once per round, bar one sitter on odd rosters. */
  rounds: number
  /** Show a starter word on each pair's first try. Off: "say any word". */
  starter: boolean
  /** Selected starter pack ids. */
  packs: string[]
}

export interface Attempt {
  /** What each player said, if someone typed it. Empty strings when not typed. */
  words: [string, string]
}

export interface Turn {
  round: number
  /** Player indexes of the pair. */
  a: number
  b: number
  starter: string
  attempts: Attempt[]
  matched: boolean
  done: boolean
}

export type Phase =
  | 'setup'
  /** The pair gets ready: starter word, or the two words to link. */
  | 'ready'
  /** 3-2-1, say it! */
  | 'count'
  /** Did you match? */
  | 'judge'
  /** The pair's result. */
  | 'scored'
  | 'results'

export interface Match {
  phase: Phase
  settings: Settings
  /** The whole schedule. Played turns are `done`. */
  turns: Turn[]
  current: number
}

export type Action =
  | { type: 'configure'; settings: Settings }
  | { type: 'start'; order: number[]; starter?: string }
  | { type: 'go' }
  | { type: 'said' }
  | { type: 'judge'; matched: boolean; words?: [string, string] }
  | { type: 'giveUp'; words?: [string, string] }
  | { type: 'next'; starter?: string }
  | { type: 'setup' }

export const playerLimits = [2, 12] as const
export const roundOptions = [1, 2, 3, 5]
/** A pair that has not matched after this many tries gives up. It counts as a miss. */
export const maxAttempts = 10

export const initialSettings: Settings = {
  players: ['Player 1', 'Player 2', 'Player 3', 'Player 4'],
  pairing: 'everyone',
  rounds: 2,
  starter: true,
  packs: starterPacks.filter(p => p.audience !== 'adult').map(p => p.id),
}

/** Points for a pair that matched on try number `attempts`. A miss scores 0. */
export function pointsFor(attempts: number, matched = true): number {
  if (!matched || attempts < 1 || attempts > maxAttempts) return 0
  if (attempts === 1) return 5
  if (attempts === 2) return 4
  if (attempts === 3) return 3
  if (attempts <= 5) return 2
  return 1
}

export const turnPoints = (turn: Turn) => turn.done ? pointsFor(turn.attempts.length, turn.matched) : 0

/**
 * A round-robin schedule by the circle method: `count - 1` rounds for an even roster, `count` for an
 * odd one (one player sits out each round). Every two players meet exactly once.
 */
export function roundRobin(count: number): [number, number][][] {
  if (count < 2) return []
  const seats = Array.from({ length: count }, (_, i) => i)
  if (count % 2) seats.push(-1)
  const n = seats.length
  const rounds: [number, number][][] = []
  for (let r = 0; r < n - 1; r++) {
    const pairs: [number, number][] = []
    for (let i = 0; i < n / 2; i++) {
      const a = seats[i]!, b = seats[n - 1 - i]!
      if (a >= 0 && b >= 0) pairs.push([a, b])
    }
    rounds.push(pairs)
    // Keep seat 0 fixed and turn everyone else one place.
    seats.splice(1, 0, seats.pop()!)
  }
  return rounds
}

/** Every turn of a match. `order` shuffles who sits where, so pairs come up in a fresh order. */
export function schedule(settings: Settings, order: readonly number[]): Turn[] {
  const count = settings.players.length
  const rounds = roundRobin(count)
  const total = settings.pairing === 'everyone' ? rounds.length : settings.rounds
  const turns: Turn[] = []
  for (let r = 0; r < total; r++) {
    for (const [x, y] of rounds[r % rounds.length]!) {
      const a = order[x] ?? x, b = order[y] ?? y
      turns.push({ round: r + 1, a, b, starter: '', attempts: [], matched: false, done: false })
    }
  }
  return turns
}

export function drawOrder(count: number, random: Random = Math.random): number[] {
  return shuffle(Array.from({ length: count }, (_, i) => i), random)
}

const isOrder = (order: unknown, count: number) => Array.isArray(order) && order.length === count &&
  new Set(order).size === count && order.every(i => Number.isInteger(i) && i >= 0 && i < count)

const validName = (name: unknown) => typeof name === 'string' && name.trim() !== '' && name.length <= 24

export function settingsError(s: Settings): string {
  const { players } = s
  if (!Array.isArray(players) || players.length < playerLimits[0] || players.length > playerLimits[1])
    return 'Add 2 to 12 players.'
  if (!players.every(validName)) return 'Give every player a name.'
  if (new Set(players.map(p => p.trim().toLowerCase())).size !== players.length) return 'Give each player a different name.'
  if (s.pairing !== 'everyone' && s.pairing !== 'rounds') return 'Choose how pairs rotate.'
  if (!roundOptions.includes(s.rounds)) return 'Choose 1 to 5 rounds.'
  if (typeof s.starter !== 'boolean') return 'Choose whether to show a starter word.'
  if (!Array.isArray(s.packs)) return 'Choose at least one starter pack.'
  return ''
}

/** Starter packs a player can pick, with 18+ packs only when the gate is on. */
export function visiblePacks(adult: boolean): PromptPack[] {
  return starterPacks.filter(p => adult || p.audience !== 'adult')
}

/** The selected packs that can actually be played right now. */
export function activePacks(settings: Settings, adult: boolean): PromptPack[] {
  return visiblePacks(adult).filter(p => settings.packs.includes(p.id))
}

export function newMatch(settings: Settings): Match {
  return { phase: 'setup', settings, turns: [], current: 0 }
}

export const currentTurn = (match: Match): Turn | undefined => match.turns[match.current]

const clean = (words?: [string, string]): [string, string] =>
  [String(words?.[0] ?? '').trim().slice(0, 40), String(words?.[1] ?? '').trim().slice(0, 40)]

function updateTurn(match: Match, change: (turn: Turn) => Turn): Match {
  const turns = match.turns.map((turn, i) => i === match.current ? change(turn) : turn)
  return { ...match, turns }
}

export function reducer(match: Match, action: Action): Match {
  const { phase, settings } = match
  const turn = currentTurn(match)
  switch (action.type) {
    case 'configure':
      return phase === 'setup' ? newMatch(action.settings) : match
    case 'start': {
      if ((phase !== 'setup' && phase !== 'results') || settingsError(settings)) return match
      if (!isOrder(action.order, settings.players.length)) return match
      const turns = schedule(settings, action.order)
      if (!turns.length) return match
      turns[0] = { ...turns[0]!, starter: settings.starter ? action.starter ?? '' : '' }
      return { ...newMatch(settings), phase: 'ready', turns }
    }
    case 'go':
      return phase === 'ready' ? { ...match, phase: 'count' } : match
    case 'said':
      return phase === 'count' ? { ...match, phase: 'judge' } : match
    case 'judge': {
      if (phase !== 'judge' || !turn) return match
      const attempts = [...turn.attempts, { words: clean(action.words) }]
      const done = action.matched || attempts.length >= maxAttempts
      const next = updateTurn(match, t => ({ ...t, attempts, matched: action.matched, done }))
      return { ...next, phase: done ? 'scored' : 'ready' }
    }
    case 'giveUp': {
      if ((phase !== 'judge' && phase !== 'ready') || !turn) return match
      // Giving up from the judge screen still counts the try that was just said.
      const attempts = phase === 'judge' ? [...turn.attempts, { words: clean(action.words) }] : turn.attempts
      return { ...updateTurn(match, t => ({ ...t, attempts, matched: false, done: true })), phase: 'scored' }
    }
    case 'next': {
      if (phase !== 'scored') return match
      const current = match.current + 1
      if (current >= match.turns.length) return { ...match, phase: 'results' }
      const turns = match.turns.map((t, i) => i === current ? { ...t, starter: settings.starter ? action.starter ?? '' : '' } : t)
      return { ...match, phase: 'ready', turns, current }
    }
    case 'setup':
      return newMatch(settings)
  }
}

/** The previous try's words, for the "link these" screen. */
export function lastWords(turn: Turn): [string, string] | undefined {
  return turn.attempts.at(-1)?.words
}

const same = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase()

/**
 * The chain a pair built, from the typed words: starter, then each try. Untyped tries show as "…".
 * e.g. ['Beach', 'sand + sun', 'summer'].
 */
export function chainSteps(turn: Turn): string[] {
  const steps: string[] = turn.starter ? [turn.starter] : []
  turn.attempts.forEach(({ words: [a, b] }, i) => {
    const final = turn.matched && i === turn.attempts.length - 1
    let step: string
    if (!a && !b) step = '…'
    else if (final && (!a || !b || same(a, b))) step = a || b
    else if (a && b && same(a, b)) step = a
    else step = (a || '?') + ' + ' + (b || '?')
    if (step === '…' && steps.at(-1) === '…') return
    steps.push(step)
  })
  return steps
}

/** True when someone typed at least one word for this turn. */
export const hasChain = (turn: Turn) => turn.attempts.some(({ words: [a, b] }) => a !== '' || b !== '')

export const chainText = (turn: Turn) => chainSteps(turn).join(' → ')

export interface PairStats {
  a: number
  b: number
  plays: number
  best: number
  average: number
  /** Total tries across every play, misses counting all their tries. */
  attempts: number
  /** Most tries in a single play. */
  longest: number
  points: number
}

const pairKey = (a: number, b: number) => Math.min(a, b) + '-' + Math.max(a, b)

/** Stats per pair over played turns, best first: average, then best, then fewer tries. */
export function pairStats(match: Match): PairStats[] {
  const map = new Map<string, PairStats>()
  for (const turn of match.turns) {
    if (!turn.done) continue
    const key = pairKey(turn.a, turn.b)
    const s = map.get(key) ?? { a: Math.min(turn.a, turn.b), b: Math.max(turn.a, turn.b), plays: 0, best: 0, average: 0, attempts: 0, longest: 0, points: 0 }
    const points = turnPoints(turn)
    s.plays += 1
    s.points += points
    s.best = Math.max(s.best, points)
    s.attempts += turn.attempts.length
    s.longest = Math.max(s.longest, turn.attempts.length)
    s.average = s.points / s.plays
    map.set(key, s)
  }
  return [...map.values()].sort((x, y) => y.average - x.average || y.best - x.best ||
    x.attempts / x.plays - y.attempts / y.plays || x.a - y.a || x.b - y.b)
}

/** Each player's total points over every turn they played. */
export function playerTotals(match: Match): number[] {
  const totals = match.settings.players.map(() => 0)
  for (const turn of match.turns) {
    const points = turnPoints(turn)
    totals[turn.a]! += points
    totals[turn.b]! += points
  }
  return totals
}

export interface Award {
  id: 'twins' | 'strangers' | 'reader' | 'oneShot'
  title: string
  emoji: string
  /** Player indexes. */
  players: number[]
  detail: string
}

const plural = (n: number, word: string) => n + ' ' + word + (n === 1 ? '' : 's')
const fmt = (n: number) => Number.isInteger(n) ? String(n) : n.toFixed(1)

/** End-of-match titles. Twin Brains and Total Strangers always go to different pairs. */
export function awards(match: Match): Award[] {
  const stats = pairStats(match)
  const out: Award[] = []
  const best = stats[0]
  const twins = best && best.points > 0 ? best : undefined
  if (twins) out.push({
    id: 'twins', title: 'Twin Brains', emoji: '🧠', players: [twins.a, twins.b],
    detail: (twins.plays > 1 ? fmt(twins.average) + ' points a game on average' : plural(twins.points, 'point')),
  })
  // Most tries in one go, then most tries overall. The Twin Brains pair cannot also be strangers.
  const strangers = stats.filter(s => s !== twins)
    .sort((x, y) => y.longest - x.longest || y.attempts - x.attempts || x.a - y.a || x.b - y.b)[0]
  if (strangers && strangers.longest > 1) {
    const key = pairKey(strangers.a, strangers.b)
    const gaveUp = match.turns.some(t => t.done && !t.matched && pairKey(t.a, t.b) === key && t.attempts.length === strangers.longest)
    out.push({
      id: 'strangers', title: 'Total Strangers', emoji: '👽', players: [strangers.a, strangers.b],
      detail: gaveUp ? 'Gave up after ' + strangers.longest + ' tries' : strangers.longest + ' tries to sync up',
    })
  }
  const totals = playerTotals(match)
  const top = Math.max(0, ...totals)
  if (top > 0) {
    const readers = totals.flatMap((t, i) => t === top ? [i] : [])
    out.push({ id: 'reader', title: 'Mind Reader', emoji: '🔮', players: readers, detail: plural(top, 'point') + ' in total' })
  }
  // A first-try match, from a pair other than the Twin Brains, who already have their title.
  const twinKey = twins && pairKey(twins.a, twins.b)
  const shot = match.turns.find(t => t.done && t.matched && t.attempts.length === 1 && pairKey(t.a, t.b) !== twinKey)
  if (shot) out.push({ id: 'oneShot', title: 'First Try', emoji: '⚡', players: [shot.a, shot.b], detail: 'Matched on the very first try' })
  return out
}
