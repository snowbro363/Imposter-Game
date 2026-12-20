import { promptPacks, type WordBombMode } from '../../content/prompts/word-bomb'
import type { PromptPack } from '../../content/schema'
import { between, randomInt, type Random } from '../../shared/lib/rng'

/**
 * Word Bomb rules. The reducer is pure: anything random (fuse length, first player, prompts) is drawn
 * by the caller and sent in the action, so tests can replay a match exactly.
 */

export type Mode = WordBombMode
export type Goal = 'points' | 'rounds'

export interface Settings {
  players: string[]
  mode: Mode
  /** Strikes that knock a player out of the bomb game. */
  strikes: number
  /** Quick Three ends when someone reaches `target` points, or after `target` full rounds. */
  goal: Goal
  target: number
  /** Selected pack ids per mode. */
  packs: Record<Mode, string[]>
}

export type Phase =
  | 'setup'
  /** Bomb: the prompt is shown and the round's first holder is named. */
  | 'ready'
  /** Bomb: the fuse is burning. */
  | 'live'
  /** Bomb: it went off. The holder took a strike. */
  | 'boom'
  /** Quick Three: pass the phone to the next player. */
  | 'turn'
  /** Quick Three: the prompt is showing and five seconds are running. */
  | 'answer'
  | 'results'

export interface Match {
  phase: Phase
  settings: Settings
  prompt: string
  /** Bomb: strikes per player. */
  strikes: number[]
  /** Bomb: who holds the phone. Quick Three: whose turn it is. */
  holder: number
  round: number
  /** Bomb: fuse length in ms for this round. Never shown. */
  fuse: number
  /** Bomb: passes made this round. Keys the holder animation. */
  passes: number
  /** Bomb: who took the last strike. */
  struck: number
  /** Quick Three: points per player. */
  scores: number[]
  /** Quick Three: turns played so far in the match. */
  turns: number
  /** Quick Three: the previous turn's result, for the hand-off screen. */
  last: { player: number; got: boolean } | null
}

export type Action =
  | { type: 'configure'; settings: Settings }
  | { type: 'start'; first: number; prompt?: string }
  | { type: 'prompt'; prompt: string }
  | { type: 'light'; fuse: number }
  | { type: 'pass' }
  | { type: 'boom' }
  | { type: 'blame'; player: number }
  | { type: 'next'; prompt?: string }
  | { type: 'reveal'; prompt: string }
  | { type: 'judge'; got: boolean }
  | { type: 'setup' }

export const playerLimits = [3, 12] as const
export const strikeOptions = [1, 2, 3, 4, 5]
export const targets: Record<Goal, number[]> = { points: [3, 5, 7, 10], rounds: [1, 2, 3, 5] }
/** Fuse bounds in ms. */
export const fuseRange = [15000, 45000] as const
export const answerSeconds = 5

export const initialSettings: Settings = {
  players: ['Player 1', 'Player 2', 'Player 3', 'Player 4'],
  mode: 'bomb',
  strikes: 3,
  goal: 'points',
  target: 5,
  packs: {
    bomb: promptPacks.bomb.filter(p => p.audience !== 'adult').map(p => p.id),
    quick: promptPacks.quick.filter(p => p.audience !== 'adult').map(p => p.id),
  },
}

/** A random fuse length in [15s, 45s]. Draw before dispatch. */
export function drawFuse(random: Random = Math.random): number {
  return Math.round(between(fuseRange[0], fuseRange[1], random))
}

export function drawFirst(players: number, random: Random = Math.random): number {
  return randomInt(players, random)
}

/** Tick tempo for how much of the fuse has burned (0–1): a slow tick that races near the end. */
export function tickBpm(burned: number): number {
  const f = Math.min(1, Math.max(0, burned))
  return Math.round(84 + 236 * f * f)
}

const validName = (name: unknown) => typeof name === 'string' && name.trim() !== '' && name.length <= 24

export function settingsError(s: Settings): string {
  const { players } = s
  if (!Array.isArray(players) || players.length < playerLimits[0] || players.length > playerLimits[1])
    return 'Add 3 to 12 players.'
  if (!players.every(validName)) return 'Give every player a name.'
  if (new Set(players.map(p => p.trim().toLowerCase())).size !== players.length) return 'Give each player a different name.'
  if (s.mode !== 'bomb' && s.mode !== 'quick') return 'Choose a mode.'
  if (!strikeOptions.includes(s.strikes)) return 'Choose 1 to 5 strikes.'
  if ((s.goal !== 'points' && s.goal !== 'rounds') || !targets[s.goal].includes(s.target)) return 'Choose how Quick Three ends.'
  if (typeof s.packs !== 'object' || s.packs === null || !Array.isArray(s.packs.bomb) || !Array.isArray(s.packs.quick))
    return 'Choose at least one prompt pack.'
  return ''
}

/** Packs a player can pick for a mode, with 18+ packs only when the gate is on. */
export function visiblePacks(mode: Mode, adult: boolean): PromptPack[] {
  return promptPacks[mode].filter(p => adult || p.audience !== 'adult')
}

/** The selected packs that can actually be played right now. */
export function activePacks(settings: Settings, adult: boolean): PromptPack[] {
  const chosen = settings.packs[settings.mode]
  return visiblePacks(settings.mode, adult).filter(p => chosen.includes(p.id))
}

export function newMatch(settings: Settings): Match {
  return {
    phase: 'setup', settings, prompt: '', strikes: settings.players.map(() => 0), holder: 0, round: 1,
    fuse: 0, passes: 0, struck: -1, scores: settings.players.map(() => 0), turns: 0, last: null,
  }
}

export const isOut = (match: Match, player: number) => (match.strikes[player] ?? 0) >= match.settings.strikes

export function activePlayers(match: Match): number[] {
  return match.settings.players.map((_, i) => i).filter(i => !isOut(match, i))
}

/** The next player still in the game after `from`, going round the circle. */
export function nextActive(match: Match, from: number): number {
  const count = match.settings.players.length
  for (let step = 1; step <= count; step++) {
    const i = (from + step) % count
    if (!isOut(match, i)) return i
  }
  return from
}

/** Bomb: the last player standing, once only one remains. */
export function bombWinner(match: Match): number | undefined {
  const active = activePlayers(match)
  return active.length === 1 ? active[0] : undefined
}

/** Quick Three: has the match reached its goal after the turns so far? */
export function quickOver(match: Match): boolean {
  const { goal, target, players } = match.settings
  return goal === 'points' ? match.scores.some(s => s >= target) : match.turns >= target * players.length
}

/** Quick Three: everyone tied for the top score. */
export function leaders(match: Match): number[] {
  const best = Math.max(...match.scores)
  return match.scores.flatMap((s, i) => s === best ? [i] : [])
}

export function reducer(match: Match, action: Action): Match {
  const { phase, settings } = match
  const bomb = settings.mode === 'bomb'
  switch (action.type) {
    case 'configure':
      return phase === 'setup' ? newMatch(action.settings) : match
    case 'start': {
      if ((phase !== 'setup' && phase !== 'results') || settingsError(settings)) return match
      const first = action.first
      if (!Number.isInteger(first) || first < 0 || first >= settings.players.length) return match
      if (bomb && !action.prompt) return match
      return { ...newMatch(settings), phase: bomb ? 'ready' : 'turn', holder: first, prompt: bomb ? action.prompt! : '' }
    }
    case 'prompt':
      return phase === 'ready' ? { ...match, prompt: action.prompt } : match
    case 'light':
      if (phase !== 'ready' || !(action.fuse >= fuseRange[0] && action.fuse <= fuseRange[1])) return match
      return { ...match, phase: 'live', fuse: action.fuse, passes: 0 }
    case 'pass':
      if (phase !== 'live') return match
      return { ...match, holder: nextActive(match, match.holder), passes: match.passes + 1 }
    case 'boom': {
      if (phase !== 'live') return match
      const strikes = [...match.strikes]
      strikes[match.holder]! += 1
      return { ...match, phase: 'boom', strikes, struck: match.holder }
    }
    case 'blame': {
      // "Wrong holder?": move the strike to whoever really had the phone.
      const { player } = action
      const from = match.struck
      if (phase !== 'boom' || player === from || !Number.isInteger(player) || player < 0 ||
          player >= settings.players.length || isOut(match, player)) return match
      const strikes = [...match.strikes]
      strikes[from]! -= 1
      strikes[player]! += 1
      return { ...match, strikes, struck: player, holder: player }
    }
    case 'next': {
      if (phase !== 'boom') return match
      if (bombWinner(match) !== undefined) return { ...match, phase: 'results' }
      if (!action.prompt) return match
      // The player who blew up starts the next round, or the next player if they are out.
      const holder = isOut(match, match.struck) ? nextActive(match, match.struck) : match.struck
      return { ...match, phase: 'ready', prompt: action.prompt, holder, round: match.round + 1, fuse: 0, passes: 0 }
    }
    case 'reveal':
      return phase === 'turn' && action.prompt ? { ...match, phase: 'answer', prompt: action.prompt } : match
    case 'judge': {
      if (phase !== 'answer') return match
      const scores = [...match.scores]
      if (action.got) scores[match.holder]! += 1
      const turns = match.turns + 1
      const next: Match = { ...match, scores, turns, last: { player: match.holder, got: action.got } }
      if (quickOver(next)) return { ...next, phase: 'results' }
      const count = settings.players.length
      return { ...next, phase: 'turn', holder: (match.holder + 1) % count,
        round: Math.floor(turns / count) + 1, prompt: '' }
    }
    case 'setup':
      return newMatch(settings)
  }
}
