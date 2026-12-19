import { categories } from '../data/words'
import { matches } from '../utils/levenshtein'
import { shuffle } from '../utils/shuffle'
import { Phase, type Action, type Deal, type Game, type Settings, type Team } from './types'

export const defaults: Settings = {
  names: Array.from({ length: 5 }, (_, i) => 'Player ' + (i + 1)),
  categories: ['animals', 'food', 'movies'],
  minutes: '3', loops: 1, imposters: null, muted: false, inPerson: false,
}

export const maxSpies = (size: number) => Math.floor((size - 1) / 2)
export const spyCount = (s: Settings) => s.imposters ?? (s.names.length < 6 ? 1 : 2)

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
  if (typeof s.muted !== 'boolean') return 'Invalid sound setting.'
  if (typeof s.inPerson !== 'boolean') return 'Choose a voting method.'
  return ''
}

export function initialGame(settings: Settings): Game {
  return {
    settings, phase: Phase.Setup, round: 0, turn: 0, active: [], tally: [], ballots: [],
    eliminated: null, outcome: null, winner: null,
    deal: { secret: { word: '', hint: '' }, category: '', spies: [], order: [] },
    score: { crew: 0, imposters: 0, points: {} },
  }
}

// Generate randomness outside the reducer so actions can be replayed.
export function dealRound(s: Settings, previous?: Deal, random = Math.random): Deal {
  const bank = categories.filter(c => s.categories.includes(c.id))
    .flatMap(c => c.words.map(secret => ({ secret, category: c.id })))
  const fresh = bank.filter(item => item.secret.word !== previous?.secret.word)
  const pool = fresh.length ? fresh : bank
  const pick = pool[Math.floor(random() * pool.length)]!
  const ids = s.names.map((_, i) => i)
  const start = Math.floor(random() * ids.length)
  const order = [...ids.slice(start), ...ids.slice(0, start)]
  const count = spyCount(s)
  let shuffled = shuffle(ids, random)
  // Reject identical teams on replay, bounding retries for deterministic RNGs.
  for (let retry = 0; previous?.spies.length === count &&
    shuffled.slice(0, count).every(id => previous.spies.includes(id)); retry++) {
    if (retry === 8) {
      shuffled = [...shuffled.slice(1), shuffled[0]!]
      break
    }
    shuffled = shuffle(ids, random)
  }
  return { ...pick, spies: shuffled.slice(0, count), order }
}

function finish(g: Game, winner: Team): Game {
  const entries = g.settings.names.map((name, id) => {
    const key = name.toLowerCase()
    const won = g.deal.spies.includes(id) === (winner === 'imposters')
    const old = Object.hasOwn(g.score.points, key) ? g.score.points[key]! : 0
    return [key, old + Number(won)] as const
  })
  const points = { ...g.score.points, ...Object.fromEntries(entries) }
  return { ...g, phase: Phase.Results, winner,
    score: { ...g.score, [winner]: g.score[winner] + 1, points } }
}

function afterElimination(g: Game): Game {
  const spies = g.active.filter(id => g.deal.spies.includes(id)).length
  if (!spies) return finish(g, 'crew')
  if (g.outcome === 'innocent' && (g.deal.spies.length === 1 || g.active.length - spies < 2 * spies))
    return finish(g, 'imposters')
  return { ...g, phase: Phase.Elimination }
}

function resolveVote(g: Game, eliminated: number | null): Game {
  if (eliminated === null) return finish({ ...g, outcome: 'tie' }, 'imposters')
  const next = { ...g, eliminated, active: g.active.filter(id => id !== eliminated) }
  return g.deal.spies.includes(eliminated)
    ? { ...next, phase: Phase.Guess, outcome: 'caught' }
    : afterElimination({ ...next, outcome: 'innocent' })
}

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
      const top = Math.max(...g.tally)
      const leaders = g.active.filter(id => g.tally[id] === top)
      return resolveVote({ ...g, tally: [], ballots: [...g.ballots, { counts: g.tally }] },
        leaders.length === 1 ? leaders[0]! : null)
    }
    case Phase.Elimination:
      return { ...g, phase: Phase.Discuss, eliminated: null, outcome: null, turn: 0 }
    default: return g
  }
}

export function gameReducer(g: Game, action: Action): Game {
  switch (action.type) {
    case 'configure':
      return g.phase === Phase.Setup ? { ...g, settings: action.settings } : g
    case 'sound':
      return { ...g, settings: { ...g.settings, muted: !g.settings.muted } }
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
      if (g.phase !== Phase.InPerson || (action.target !== null && !g.active.includes(action.target))) return g
      return resolveVote({ ...g, ballots: [...g.ballots, { inPerson: action.target }] }, action.target)
    case 'vote': {
      if (g.phase !== Phase.Vote || !g.active.includes(action.target) || g.active[g.turn] === action.target) return g
      const tally = g.tally.map((v, i) => v + Number(i === action.target))
      return { ...g, turn: g.turn + 1, tally,
        phase: g.turn + 1 === g.active.length ? Phase.Count : Phase.Handoff }
    }
    case 'guess':
      if (g.phase !== Phase.Guess) return g
      return matches(action.value, g.deal.secret.word)
        ? finish({ ...g, outcome: 'stolen' }, 'imposters') : afterElimination(g)
  }
}
