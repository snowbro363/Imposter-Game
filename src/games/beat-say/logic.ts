import { beatSets, type BeatGrid, type BeatLevel, type BeatSet } from '../../content/prompts/beat-say'

/**
 * Sakto Beat rules. Players take turns in roster order. Everyone still in plays the current level
 * once per round; Nailed it moves them up, Slipped ends their run. The reducer is pure: the grid
 * is drawn by the caller and sent in the action.
 */

export interface Settings {
  players: string[]
  /** Solo practice: only the first name plays. */
  solo: boolean
  sets: BeatSet[]
  /** Show the Tagalog word under each Pinoy picture. */
  labels: boolean
}

export type Phase =
  | 'setup'
  /** Whose turn it is, before the beat starts. */
  | 'ready'
  /** The beat is running: count-in, then one picture per beat. */
  | 'play'
  /** The run is over. The group decides. */
  | 'judge'
  | 'results'

export interface Match {
  phase: Phase
  settings: Settings
  /** Highest level each player nailed (0 = none yet). */
  best: number[]
  /** Slipped, or cleared the last level. */
  done: boolean[]
  turn: number
  /** The level everyone still in is playing this round. */
  level: BeatLevel
  grid: BeatGrid | null
  /** Runs judged so far. */
  runs: number
  /** Restarts of the current run, so the beat remounts. */
  take: number
  last: { player: number; nailed: boolean; level: number } | null
}

export type Action =
  | { type: 'configure'; settings: Settings }
  | { type: 'start' }
  | { type: 'go'; grid: BeatGrid }
  | { type: 'retry' }
  | { type: 'ran' }
  | { type: 'judge'; nailed: boolean }
  | { type: 'setup' }

export const playerLimits = [1, 12] as const

/** Tempo per level, 90 → 140 BPM. */
export const levels: { level: BeatLevel; bpm: number; name: string }[] = [
  { level: 1, bpm: 90, name: 'Warm-up' },
  { level: 2, bpm: 100, name: 'Chill' },
  { level: 3, bpm: 110, name: 'Groove' },
  { level: 4, bpm: 120, name: 'Bilis' },
  { level: 5, bpm: 130, name: 'Turbo' },
  { level: 6, bpm: 140, name: 'Sakto Master' },
]
export const maxLevel = levels.length as BeatLevel

export const bpmFor = (level: number) => levels[Math.min(Math.max(level, 1), maxLevel) - 1]!.bpm
export const levelName = (level: number) => levels[Math.min(Math.max(level, 1), maxLevel) - 1]!.name

/** Beats in one run: a 4-beat count-in, 8 pictures, then the closing hit. */
export const countIn = 4
export const cellCount = 8
export const finalBeat = countIn + cellCount

export const initialSettings: Settings = {
  players: ['Player 1', 'Player 2', 'Player 3'],
  solo: false,
  sets: beatSets.map(s => s.id),
  labels: true,
}

/** The names that play this match. */
export const roster = (s: Settings) => s.solo ? s.players.slice(0, 1) : s.players

const validName = (name: unknown) => typeof name === 'string' && name.trim() !== '' && name.length <= 24

export function settingsError(s: Settings): string {
  const { players } = s
  if (!Array.isArray(players) || players.length < playerLimits[0] || players.length > playerLimits[1])
    return 'Add 1 to 12 players.'
  const playing = roster(s)
  if (!playing.every(validName)) return 'Give every player a name.'
  if (new Set(playing.map(p => p.trim().toLowerCase())).size !== playing.length) return 'Give each player a different name.'
  if (typeof s.solo !== 'boolean' || typeof s.labels !== 'boolean') return 'Check the settings.'
  if (!Array.isArray(s.sets) || !s.sets.length || !s.sets.every(id => beatSets.some(b => b.id === id)))
    return 'Choose at least one picture set.'
  return ''
}

export function newMatch(settings: Settings): Match {
  const count = roster(settings).length
  return {
    phase: 'setup', settings, best: Array<number>(count).fill(0), done: Array<boolean>(count).fill(false),
    turn: 0, level: 1, grid: null, runs: 0, take: 0, last: null,
  }
}

/** Everyone tied for the highest level. Empty when nobody nailed a single run. */
export function winners(match: Match): number[] {
  const top = Math.max(0, ...match.best)
  return top ? match.best.flatMap((b, i) => b === top ? [i] : []) : []
}

export const isOver = (match: Match) => match.done.every(Boolean)

export function reducer(match: Match, action: Action): Match {
  const { phase, settings } = match
  switch (action.type) {
    case 'configure':
      return phase === 'setup' ? newMatch(action.settings) : match
    case 'start':
      if ((phase !== 'setup' && phase !== 'results') || settingsError(settings)) return match
      return { ...newMatch(settings), phase: 'ready' }
    case 'go':
      if (phase !== 'ready' || action.grid.cells.length !== cellCount) return match
      return { ...match, phase: 'play', grid: action.grid, take: match.take + 1 }
    case 'retry':
      return (phase === 'judge' || phase === 'play') && match.grid ? { ...match, phase: 'play', take: match.take + 1 } : match
    case 'ran':
      return phase === 'play' ? { ...match, phase: 'judge' } : match
    case 'judge': {
      if (phase !== 'judge') return match
      const { turn, level } = match
      const best = [...match.best]
      const done = [...match.done]
      if (action.nailed) best[turn] = level
      if (!action.nailed || level >= maxLevel) done[turn] = true
      const last = { player: turn, nailed: action.nailed, level }
      const base = { ...match, best, done, last, runs: match.runs + 1, grid: null }
      // Next player still in this round, else the first one still in, a level up.
      let next = done.findIndex((d, i) => i > turn && !d)
      let nextLevel = level
      if (next < 0) {
        next = done.findIndex(d => !d)
        nextLevel = Math.min(level + 1, maxLevel) as BeatLevel
      }
      if (next < 0) return { ...base, phase: 'results' }
      return { ...base, phase: 'ready', turn: next, level: nextLevel }
    }
    case 'setup':
      return newMatch(settings)
  }
}

export type Cue =
  | { kind: 'wait' }
  /** Count-in beat 0–3. */
  | { kind: 'count'; beat: number }
  /** Picture 0–7 is lit. */
  | { kind: 'cell'; cell: number }
  | { kind: 'done' }

/**
 * Where the run is at audio time `now`, given the scheduled time of each beat so far (index 0 is
 * the first count-in beat). A beat counts from the moment its time arrives, so the highlight
 * moves exactly when the drum hits. Pure, for tests and the animation frame loop.
 */
export function cueAt(times: readonly (number | undefined)[], now: number): Cue {
  let beat = -1
  for (let i = 0; i < times.length; i++) {
    const time = times[i]
    if (time === undefined) continue
    if (time > now) break
    beat = i
  }
  if (beat < 0) return { kind: 'wait' }
  if (beat < countIn) return { kind: 'count', beat }
  if (beat < finalBeat) return { kind: 'cell', cell: beat - countIn }
  return { kind: 'done' }
}

/** The lit picture at audio time `now`, or -1 during the count-in and after the last beat. */
export function litCell(times: readonly (number | undefined)[], now: number): number {
  const cue = cueAt(times, now)
  return cue.kind === 'cell' ? cue.cell : -1
}

export const sameCue = (a: Cue, b: Cue) => a.kind === b.kind &&
  (a.kind !== 'count' || a.beat === (b as typeof a).beat) && (a.kind !== 'cell' || a.cell === (b as typeof a).cell)
