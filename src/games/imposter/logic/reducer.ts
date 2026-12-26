import { categories } from '../../../content/words'
import type { Level } from '../../../content/schema'
import { drawFromBag } from '../../../shared/lib/bag'
import { randomInt, weightedSample, type Random } from '../../../shared/lib/rng'
import { matches } from '../../../shared/lib/text'
import {
  Phase, type Action, type Ballot, type Deal, type Difficulty, type Entry, type Game, type HintLevel, type Score,
  type Settings, type Team, type TieRule,
} from './types'

export const defaults: Settings = {
  names: Array.from({ length: 5 }, (_, i) => 'Player ' + (i + 1)),
  categories: ['barkada', 'crime', 'food', 'movies'],
  minutes: '3', loops: 1, imposters: null, inPerson: false,
  difficulty: 'mixed', hints: 'vague', taglish: false, tieRule: 'revote',
}

export const difficulties: readonly Difficulty[] = ['easy', 'mixed', 'hard']
export const hintLevels: readonly HintLevel[] = ['none', 'vague', 'clear']
export const tieRules: readonly TieRule[] = ['revote', 'imposters']

export const maxSpies = (size: number) => Math.floor((size - 1) / 2)
/** Auto: one imposter for 3–6 players, two for 7–12. */
export const spyCount = (s: Settings) => s.imposters ?? (s.names.length <= 6 ? 1 : 2)

export function validate(s: Settings): string {
  if (!Array.isArray(s.names) || s.names.length < 3 || s.names.length > 12) return 'Add 3 to 12 players.'
  if (s.names.some(n => typeof n !== 'string' || !n.trim() || n.length > 24)) return 'Give each player a name of 1–24 characters.'
  if (new Set(s.names.map(n => n.trim().toLowerCase())).size !== s.names.length) return 'Give each player a different name.'
  if (!Array.isArray(s.categories) || !s.categories.length ||
      !s.categories.every(id => categories.some(c => c.id === id))) return 'Choose at least one category.'
  if (typeof s.minutes !== 'string' || !/^\d{1,2}$/.test(s.minutes) || +s.minutes < 1 || +s.minutes > 60)
    return 'Enter a whole number of minutes from 1 to 60.'
  if (![1, 2, 3].includes(s.loops)) return 'Choose 1 to 3 loops.'
  if (!Number.isInteger(spyCount(s)) || spyCount(s) < 1 || spyCount(s) > maxSpies(s.names.length))
    return 'Choose Auto or a valid imposter count.'
  if (typeof s.inPerson !== 'boolean') return 'Choose a voting method.'
  if (!difficulties.includes(s.difficulty)) return 'Choose a difficulty.'
  if (!hintLevels.includes(s.hints) || typeof s.taglish !== 'boolean') return 'Choose a hint level.'
  if (!tieRules.includes(s.tieRule)) return 'Choose a tie rule.'
  return ''
}

export const emptyScore: Score = { crew: 0, imposters: 0, points: {} }

export function initialGame(settings: Settings, score: Score = emptyScore, round = 0): Game {
  return {
    settings, phase: Phase.Setup, round, turn: 0, active: [], tally: [], ballots: [], revote: null,
    eliminated: null, outcome: null, winner: null,
    deal: { secret: { word: '', hint: '', level: 2 }, category: '', spies: [], order: [] },
    score,
  }
}

/* ---------- Dealing ---------- */

const levels: Record<Difficulty, readonly Level[]> = { easy: [1], mixed: [1, 2, 3], hard: [2, 3] }

export interface PoolItem { secret: Entry; category: string }

/** The words a round can use. Falls back to every level when the difficulty leaves none. */
export function wordPool(s: Pick<Settings, 'categories' | 'difficulty'>): { items: PoolItem[]; fallback: boolean } {
  const all = categories.filter(c => s.categories.includes(c.id))
    .flatMap(c => c.words.map(secret => ({ secret, category: c.id })))
  const allowed = levels[s.difficulty] ?? levels.mixed
  const items = all.filter(item => allowed.includes(item.secret.level))
  return items.length ? { items, fallback: false } : { items: all, fallback: s.difficulty !== 'mixed' }
}

/** Word history key (for shared/lib/bag) and word id. One history per category. */
export const historyKey = (categoryId: string) => 'imposter.' + categoryId
export const wordId = (categoryId: string, word: string) => categoryId + ':' + word

/** Imposter rounds to remember: the fairness window is the number of players, at most 12. */
export const imposterMemory = 12

export interface History {
  /** Played word ids per category id. */
  words: Readonly<Record<string, readonly string[]>>
  /** Each past round's imposters by trimmed lowercase name, oldest first. */
  imposters: readonly (readonly string[])[]
}
export const emptyHistory: History = { words: {}, imposters: [] }

export interface DealResult {
  deal: Deal
  /** New word history for every selected category. */
  words: Record<string, string[]>
  imposters: string[][]
}

/**
 * Deal a round. Randomness and history come in from outside so the reducer stays pure and
 * actions can be replayed: the caller reads history before and stores the result's after.
 */
export function dealRound(s: Settings, history: History = emptyHistory, previous?: Deal,
  random: Random = Math.random): DealResult {
  // 1. The word: uniform over unused words of every selected category.
  const { items } = wordPool(s)
  const idOf = (item: PoolItem) => wordId(item.category, item.secret.word)
  const used = s.categories.flatMap(id => history.words[id] ?? [])
  const last = previous?.category ? wordId(previous.category, previous.secret.word) : undefined
  const draw = drawFromBag(items, idOf, used, random, last)
  if (!draw) throw new Error('No words to deal')
  const picked = idOf(draw.item)
  const pool = new Set(items.map(idOf))
  const words: Record<string, string[]> = {}
  for (const id of s.categories) {
    const known = new Set(categories.find(c => c.id === id)?.words.map(w => wordId(id, w.word)))
    // Drop ids of removed words; on a reset forget only the words this pool could deal.
    const kept = (history.words[id] ?? []).filter(u => known.has(u) && !(draw.reset && pool.has(u)) && u !== picked)
    words[id] = id === draw.item.category ? [...kept, picked] : kept
  }

  // 2. The imposters: players who were imposter less often in the last N rounds are likelier.
  const names = s.names.map(n => n.trim().toLowerCase())
  const ids = names.map((_, i) => i)
  const count = spyCount(s)
  const recent = history.imposters.slice(-names.length)
  const times = names.map(name => recent.filter(round => round.includes(name)).length)
  const sample = () => weightedSample(ids, count, id => 1 / (1 + times[id]!), random)
  const same = (spies: number[]) => previous?.spies.length === count && spies.every(id => previous.spies.includes(id))
  let spies = sample()
  // Reject an identical lineup on replay, bounding retries for deterministic RNGs.
  for (let retry = 0; same(spies); retry++) {
    if (retry === 8) {
      const others = ids.filter(id => !spies.includes(id))
      spies = [...spies.slice(1), others[randomInt(others.length, random)]!]
      break
    }
    spies = sample()
  }

  // 3. The clue order: a random crew member starts, then it goes around the circle.
  const crew = ids.filter(id => !spies.includes(id))
  const start = crew[randomInt(crew.length, random)]!
  const order = [...ids.slice(start), ...ids.slice(0, start)]

  return {
    deal: { ...draw.item, spies, order, ...(draw.reset && { reshuffled: true }) },
    words,
    imposters: [...history.imposters.map(round => [...round]), spies.map(id => names[id]!)].slice(-imposterMemory),
  }
}

/** The hint the imposter sees, or null for none. */
export function hintFor(entry: Entry, s: Pick<Settings, 'hints' | 'taglish'>): string | null {
  if (s.hints === 'none') return null
  if (s.taglish && entry.tl?.trim()) return entry.tl.trim()
  return (s.hints === 'clear' ? entry.clue ?? entry.hint : entry.hint).trim() || null
}

/* ---------- Game flow ---------- */

function finish(g: Game, winner: Team): Game {
  const entries = g.settings.names.map((name, id) => {
    const key = name.toLowerCase()
    const won = g.deal.spies.includes(id) === (winner === 'imposters')
    const old = Object.hasOwn(g.score.points, key) ? g.score.points[key]! : 0
    return [key, old + Number(won)] as const
  })
  const points = { ...g.score.points, ...Object.fromEntries(entries) }
  return { ...g, phase: Phase.Results, winner, revote: null,
    score: { ...g.score, [winner]: g.score[winner] + 1, points } }
}

function afterElimination(g: Game): Game {
  const spies = g.active.filter(id => g.deal.spies.includes(id)).length
  if (!spies) return finish(g, 'crew')
  if (g.outcome === 'innocent' && (g.deal.spies.length === 1 || g.active.length - spies < 2 * spies))
    return finish(g, 'imposters')
  return { ...g, phase: Phase.Elimination }
}

function resolveVote(g: Game, eliminated: number): Game {
  const next = { ...g, eliminated, revote: null, active: g.active.filter(id => id !== eliminated) }
  return g.deal.spies.includes(eliminated)
    ? { ...next, phase: Phase.Guess, outcome: 'caught' }
    : afterElimination({ ...next, outcome: 'innocent' })
}

/** A tied vote: one revote among the tied players, or a win for the imposters. */
function resolveTie(g: Game, tied: number[]): Game {
  if (g.settings.tieRule === 'revote' && !g.revote) return { ...g, phase: Phase.Tie, revote: tied, tally: [] }
  return finish({ ...g, outcome: 'tie' }, 'imposters')
}

/** Who can be voted out right now. */
export const candidates = (g: Game) => g.revote ?? g.active

function beginVoting(g: Game, inPerson: boolean): Game {
  return { ...g, phase: inPerson ? Phase.InPerson : Phase.Handoff, turn: 0,
    tally: inPerson ? [] : g.settings.names.map(() => 0) }
}

function advance(g: Game): Game {
  const { phase, turn, settings } = g
  switch (phase) {
    case Phase.Reveal:
      return turn + 1 < settings.names.length ? { ...g, turn: turn + 1 } : { ...g, phase: Phase.Describe, turn: 0 }
    case Phase.Describe:
      return turn + 1 < settings.names.length * settings.loops
        ? { ...g, turn: turn + 1 } : { ...g, phase: Phase.Discuss, turn: 0 }
    case Phase.Discuss:
      return beginVoting(g, settings.inPerson)
    case Phase.Handoff:
      return { ...g, phase: Phase.Vote }
    case Phase.Count: {
      const choices = candidates(g)
      const top = Math.max(...choices.map(id => g.tally[id] ?? 0))
      const leaders = choices.filter(id => g.tally[id] === top)
      const ballot: Ballot = g.revote ? { counts: g.tally, revote: true } : { counts: g.tally }
      const counted = { ...g, tally: [], ballots: [...g.ballots, ballot] }
      return leaders.length === 1 ? resolveVote(counted, leaders[0]!) : resolveTie(counted, leaders)
    }
    case Phase.Tie: {
      // Revote the same way the tied vote was taken.
      const last = g.ballots.at(-1)
      return beginVoting(g, last !== undefined && 'inPerson' in last)
    }
    case Phase.Elimination:
      return { ...g, phase: Phase.Discuss, eliminated: null, outcome: null, turn: 0 }
    default: return g
  }
}

function recordInPerson(g: Game, target: number | null, names?: number[]): Game {
  const choices = candidates(g)
  if (target !== null && !choices.includes(target)) return g
  if (names !== undefined && (target !== null || names.length < 2 || new Set(names).size !== names.length ||
      !names.every(id => choices.includes(id)))) return g
  const tied = names && [...names].sort((a, b) => a - b)
  const ballot: Ballot = { inPerson: target, ...(tied && { tied }), ...(g.revote && { revote: true }) }
  const recorded = { ...g, ballots: [...g.ballots, ballot] }
  // Without a list of who tied, everyone still in the vote takes part in the revote.
  return target === null ? resolveTie(recorded, tied ?? choices) : resolveVote(recorded, target)
}

export function gameReducer(g: Game, action: Action): Game {
  switch (action.type) {
    case 'configure':
      return g.phase === Phase.Setup ? { ...g, settings: action.settings } : g
    case 'setup':
      return { ...initialGame(g.settings), round: g.round, score: g.score }
    case 'start': {
      if (validate(g.settings) || ![Phase.Setup, Phase.Results].includes(g.phase)) return g
      const names = g.settings.names.map(n => n.trim())
      return { ...initialGame({ ...g.settings, names }), phase: Phase.Reveal,
        deal: action.deal, active: names.map((_, i) => i), round: g.round + 1, score: g.score }
    }
    case 'next': return advance(g)
    case 'switchVoting':
      if (g.phase === Phase.InPerson) return beginVoting(g, false)
      if (g.phase === Phase.Handoff && g.turn === 0) return beginVoting(g, true)
      return g
    case 'inPersonResult':
      return g.phase === Phase.InPerson ? recordInPerson(g, action.target, action.tied) : g
    case 'vote': {
      if (g.phase !== Phase.Vote || !candidates(g).includes(action.target) || g.active[g.turn] === action.target) return g
      const tally = g.tally.map((v, i) => v + Number(i === action.target))
      return { ...g, turn: g.turn + 1, tally,
        phase: g.turn + 1 === g.active.length ? Phase.Count : Phase.Handoff }
    }
    case 'guess':
      if (g.phase !== Phase.Guess) return g
      return matches(action.value, g.deal.secret)
        ? finish({ ...g, outcome: 'stolen' }, 'imposters') : afterElimination(g)
  }
}
