import { spectrumPacks, type Spectrum, type SpectrumPack } from '../../content/prompts/on-the-scale'
import { defaultPacks } from '../../content/schema'
import type { Team } from '../../shared/engines/teamTurns'
import { randomInt, type Random } from '../../shared/lib/rng'

/**
 * On the Scale rules. The reducer is pure: every card and hidden target is drawn by the caller and sent in
 * the action, so tests can replay a match exactly.
 */

export type { Spectrum, Team }
export type Mode = 'teams' | 'coop'
export type Goal = 'points' | 'rounds'
export type Side = 'left' | 'right'

export interface Settings {
  mode: Mode
  teams: [Team, Team]
  /** Co-op roster. */
  players: string[]
  /** Teams: first to `target` points, or `target` rounds (each team once per round). */
  goal: Goal
  target: number
  /** Teams: the other team may call left or right of the needle for a bonus point. */
  bonus: boolean
  packs: string[]
}

export type Phase =
  /** Pass to the clue-giver, who peeks at the hidden target. */
  | 'setup' | 'clue'
  /** The team drags the needle. */
  | 'guess'
  /** The other team calls left or right of the needle. */
  | 'call'
  | 'reveal' | 'results'

export interface Round {
  /** Team index in team mode, 0 in co-op. */
  team: number
  giver: string
  card: Spectrum
  target: number
  needle: number
  points: number
  call: Side | null
  /** Bonus point for the other team. */
  bonus: number
}

export interface Match {
  phase: Phase
  settings: Settings
  /** Turns played before the current one. */
  turn: number
  card: Spectrum
  target: number
  needle: number
  call: Side | null
  scores: [number, number]
  rounds: Round[]
}

export type Action =
  | { type: 'configure'; settings: Settings }
  | { type: 'start'; card: Spectrum; target: number }
  /** A fresh card and target for the same clue-giver. */
  | { type: 'swap'; card: Spectrum; target: number }
  | { type: 'clued' }
  | { type: 'lock'; needle: number }
  | { type: 'call'; side: Side | null }
  | { type: 'next'; card?: Spectrum; target?: number }
  | { type: 'setup' }

export const teamLimits = [2, 8] as const
export const coopLimits = [2, 12] as const
export const coopCards = 7
export const targets: Record<Goal, number[]> = { points: [6, 10, 15], rounds: [2, 3, 5] }

/**
 * Half-widths of the scoring bands, in dial units (the dial runs 0–100). A needle within 3 of the
 * target is a bullseye, within 7 is near, within 12 is outer, and anything further misses.
 */
export const bands = [
  { reach: 3, points: 4, name: 'Bullseye' },
  { reach: 7, points: 3, name: 'Near' },
  { reach: 12, points: 2, name: 'Close' },
] as const

/** Points for a needle at `distance` from the target. */
export function scoreForDistance(distance: number): number {
  const d = Math.abs(distance)
  return bands.find(b => d <= b.reach)?.points ?? 0
}

export function score(needle: number, target: number): number {
  return scoreForDistance(needle - target)
}

/** The other team's call is right when the target sits on that side of the needle. */
export function bonusFor(call: Side | null, needle: number, target: number): number {
  if (call === 'left') return target < needle ? 1 : 0
  if (call === 'right') return target > needle ? 1 : 0
  return 0
}

/** A hidden target from 0 to 100. Draw before dispatch. */
export function drawTarget(random: Random = Math.random): number {
  return randomInt(101, random)
}

export const clamp = (value: number) => Math.min(100, Math.max(0, Math.round(value)))

/* Dial geometry, in SVG units. 0 sits at the far left, 100 at the far right, 50 straight up. */
export const dial = { cx: 120, cy: 120, r: 104 } as const

/** Degrees counterclockwise from the right-pointing axis: 0 → 180°, 50 → 90°, 100 → 0°. */
export function valueToAngle(value: number): number {
  return 180 - Math.min(100, Math.max(0, value)) * 1.8
}

export function angleToValue(degrees: number): number {
  return clamp((180 - degrees) / 1.8)
}

/** The point at `value` on a circle of `radius` around the dial's center. */
export function valueToPoint(value: number, radius: number = dial.r): { x: number; y: number } {
  const a = valueToAngle(value) * Math.PI / 180
  return { x: dial.cx + radius * Math.cos(a), y: dial.cy - radius * Math.sin(a) }
}

/** The dial value under a point. Points below the center snap to whichever end is nearer. */
export function pointToValue(x: number, y: number): number {
  const dx = x - dial.cx
  const dy = dial.cy - y
  if (dy <= 0) return dx < 0 ? 0 : 100
  return angleToValue(Math.atan2(dy, dx) * 180 / Math.PI)
}

export const initialSettings: Settings = {
  mode: 'teams',
  teams: [
    { name: 'Team Mango', players: ['Player 1', 'Player 2'] },
    { name: 'Team Ube', players: ['Player 3', 'Player 4'] },
  ],
  players: ['Player 1', 'Player 2', 'Player 3'],
  goal: 'points',
  target: 10,
  bonus: true,
  packs: defaultPacks(spectrumPacks),
}

const validName = (name: unknown) => typeof name === 'string' && name.trim() !== '' && name.length <= 24
const distinct = (names: string[]) => new Set(names.map(n => n.trim().toLowerCase())).size === names.length

export function settingsError(s: Settings): string {
  if (s.mode === 'teams') {
    const { teams } = s
    if (!Array.isArray(teams) || teams.length !== 2 || teams.some(t => !t || !validName(t.name)))
      return 'Give both teams a name.'
    if (!distinct(teams.map(t => t.name))) return 'Choose different team names.'
    for (const team of teams) {
      if (!Array.isArray(team.players) || team.players.length < teamLimits[0] || team.players.length > teamLimits[1])
        return 'Each team needs 2 to 8 players.'
      if (!team.players.every(validName)) return 'Give every player a name.'
      if (!distinct(team.players)) return 'Give each player on the same team a different name.'
    }
    if ((s.goal !== 'points' && s.goal !== 'rounds') || !targets[s.goal].includes(s.target)) return 'Choose how the match ends.'
  } else if (s.mode === 'coop') {
    const { players } = s
    if (!Array.isArray(players) || players.length < coopLimits[0] || players.length > coopLimits[1])
      return 'Add 2 to 12 players.'
    if (!players.every(validName)) return 'Give every player a name.'
    if (!distinct(players)) return 'Give each player a different name.'
  } else return 'Choose a mode.'
  if (!Array.isArray(s.packs)) return 'Choose at least one pack.'
  return ''
}

/** Packs a player can pick, with 18+ packs only when the gate is on. */
export function visiblePacks(adult: boolean): SpectrumPack[] {
  return spectrumPacks.filter(p => adult || p.audience !== 'adult')
}

/** The selected packs that can be played right now. */
export function activePacks(settings: Settings, adult: boolean): SpectrumPack[] {
  return visiblePacks(adult).filter(p => settings.packs.includes(p.id))
}

/** Who gives the clue this turn. Teams alternate, and each team's clue-giver rotates in roster order. */
export function turnInfo(match: Match) {
  const { settings, turn } = match
  if (settings.mode === 'coop') {
    const players = settings.players
    return { team: 0, giver: players[turn % players.length]!, number: turn + 1 }
  }
  const team = turn % 2
  const players = settings.teams[team]!.players
  return { team, giver: players[Math.floor(turn / 2) % players.length]!, number: Math.floor(turn / 2) + 1 }
}

/** Has the match reached its end after the turns played so far? */
export function isOver(match: Match): boolean {
  const { settings, rounds, scores } = match
  if (settings.mode === 'coop') return rounds.length >= coopCards
  if (settings.goal === 'rounds') return rounds.length >= settings.target * 2
  // First to the target. A tie at or past it plays on until one team leads.
  return Math.max(...scores) >= settings.target && scores[0] !== scores[1]
}

/** The winning team, or undefined for a draw. */
export function winner(match: Match): number | undefined {
  const [a, b] = match.scores
  return a === b ? undefined : a > b ? 0 : 1
}

/** Co-op rating for a total out of 28. */
export function rating(total: number): { title: string; line: string } {
  if (total >= 25) return { title: 'Spot on!', line: 'Mind readers. Are you sharing one brain?' }
  if (total >= 19) return { title: 'Ang galing!', line: 'Totally in sync. Your barkada gets each other.' }
  if (total >= 13) return { title: 'Pwede na!', line: 'Close enough most of the time. Not bad at all.' }
  if (total >= 7) return { title: 'Medyo malayo', line: 'You live on the same planet, just different provinces.' }
  return { title: 'Ligaw!', line: 'Lost on the dial. Time for a rematch.' }
}

export const maxCoopScore = coopCards * bands[0].points

export function newMatch(settings: Settings): Match {
  return { phase: 'setup', settings, turn: 0, card: ['', ''], target: 50, needle: 50, call: null, scores: [0, 0], rounds: [] }
}

const validTarget = (target: unknown): target is number =>
  typeof target === 'number' && Number.isInteger(target) && target >= 0 && target <= 100
const validCard = (card: unknown): card is Spectrum =>
  Array.isArray(card) && card.length === 2 && card.every(side => typeof side === 'string' && side)

/** Score the current turn and move to the reveal. */
function reveal(match: Match, call: Side | null): Match {
  const { team, giver } = turnInfo(match)
  const { needle, target, card } = match
  const points = score(needle, target)
  const teams = match.settings.mode === 'teams'
  const bonus = teams ? bonusFor(call, needle, target) : 0
  const scores: [number, number] = [...match.scores]
  scores[team]! += points
  if (teams) scores[1 - team]! += bonus
  const round: Round = { team, giver, card, target, needle, points, call, bonus }
  return { ...match, phase: 'reveal', call, scores, rounds: [...match.rounds, round] }
}

export function reducer(match: Match, action: Action): Match {
  const { phase, settings } = match
  switch (action.type) {
    case 'configure':
      return phase === 'setup' ? newMatch(action.settings) : match
    case 'start':
      if ((phase !== 'setup' && phase !== 'results') || settingsError(settings)) return match
      if (!validCard(action.card) || !validTarget(action.target)) return match
      return { ...newMatch(settings), phase: 'clue', card: action.card, target: action.target }
    case 'swap':
      if (phase !== 'clue' || !validCard(action.card) || !validTarget(action.target)) return match
      return { ...match, card: action.card, target: action.target }
    case 'clued':
      return phase === 'clue' ? { ...match, phase: 'guess', needle: 50 } : match
    case 'lock': {
      if (phase !== 'guess' || typeof action.needle !== 'number' || !Number.isFinite(action.needle)) return match
      const locked = { ...match, needle: clamp(action.needle) }
      return settings.mode === 'teams' && settings.bonus ? { ...locked, phase: 'call' } : reveal(locked, null)
    }
    case 'call':
      return phase === 'call' ? reveal(match, action.side) : match
    case 'next': {
      if (phase !== 'reveal') return match
      if (isOver(match)) return { ...match, phase: 'results' }
      if (!validCard(action.card) || !validTarget(action.target)) return match
      return { ...match, phase: 'clue', turn: match.turn + 1, card: action.card, target: action.target,
        needle: 50, call: null }
    }
    case 'setup':
      return newMatch(settings)
  }
}
