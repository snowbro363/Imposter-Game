import { mostLikelyPacks } from '../../content/prompts/most-likely'
import type { PromptPack } from '../../content/schema'

/**
 * Turo-Turo (Most Likely To) rules. The reducer is pure: prompts are drawn by the caller and sent in
 * the action, so tests can replay a match exactly.
 */

/** `point`: everyone points at once and the group records the result. `vote`: private votes on the phone. */
export type Mode = 'point' | 'vote'

export interface Settings {
  players: string[]
  mode: Mode
  /** Prompts per match, or 0 for endless. */
  rounds: number
  /** Phone votes: may a player vote for themselves? */
  selfVote: boolean
  /** Selected pack ids. */
  packs: string[]
}

export type Phase =
  | 'setup'
  /** The prompt is shown to everyone. */
  | 'prompt'
  /** Point mode: 3-2-1, everyone points, then someone records who got the most fingers. */
  | 'point'
  /** Phone vote: pass the phone to the next voter. */
  | 'handoff'
  /** Phone vote: one player's private ballot. */
  | 'ballot'
  /** Phone vote: everyone has voted; nothing is shown until the group taps Reveal. */
  | 'counted'
  /** The winner of this prompt, with the vote chart in phone-vote mode. */
  | 'result'
  | 'awards'

export interface RoundResult {
  prompt: string
  /** Everyone who got the most votes or fingers. Several on a tie, none when skipped. */
  winners: number[]
  /** Phone votes per player. Null in point mode. */
  counts: number[] | null
}

export interface Match {
  phase: Phase
  settings: Settings
  prompt: string
  /** The prompt being played, from 1. */
  round: number
  /** Phone vote: who is voting now. */
  voter: number
  /** Phone vote: votes cast this round, in voter order (index = voter, value = target). */
  votes: number[]
  results: RoundResult[]
}

export type Action =
  | { type: 'configure'; settings: Settings }
  | { type: 'start'; prompt: string }
  /** Swap the current prompt for another before anyone answers. */
  | { type: 'swap'; prompt: string }
  /** Begin answering: the countdown in point mode, the first hand-off in phone-vote mode. */
  | { type: 'go' }
  /** Point mode: who got the most fingers. Two or more for a tie, none to skip. */
  | { type: 'record'; winners: number[] }
  | { type: 'ready' }
  | { type: 'vote'; target: number }
  | { type: 'reveal' }
  /** Next prompt. Without a prompt, or after the last round, the match ends. */
  | { type: 'next'; prompt?: string }
  | { type: 'finish' }
  | { type: 'setup' }

export const playerLimits = [3, 12] as const
/** Rounds per match; 0 is endless. */
export const roundOptions = [10, 15, 20, 0]
export const countdownFrom = 3

export const initialSettings: Settings = {
  players: ['Player 1', 'Player 2', 'Player 3', 'Player 4'],
  mode: 'point',
  rounds: 10,
  selfVote: false,
  packs: mostLikelyPacks.filter(p => p.audience !== 'adult').map(p => p.id),
}

const validName = (name: unknown) => typeof name === 'string' && name.trim() !== '' && name.length <= 24

export function settingsError(s: Settings): string {
  const { players } = s
  if (!Array.isArray(players) || players.length < playerLimits[0] || players.length > playerLimits[1])
    return 'Add 3 to 12 players.'
  if (!players.every(validName)) return 'Give every player a name.'
  if (new Set(players.map(p => p.trim().toLowerCase())).size !== players.length) return 'Give each player a different name.'
  if (s.mode !== 'point' && s.mode !== 'vote') return 'Choose a mode.'
  if (!roundOptions.includes(s.rounds)) return 'Choose how many prompts to play.'
  if (typeof s.selfVote !== 'boolean') return 'Choose whether players can vote for themselves.'
  if (!Array.isArray(s.packs)) return 'Choose at least one prompt pack.'
  return ''
}

/** Packs a player can pick, with 18+ packs only when the gate is on. */
export function visiblePacks(adult: boolean): PromptPack[] {
  return mostLikelyPacks.filter(p => adult || p.audience !== 'adult')
}

/** The selected packs that can actually be played right now. */
export function activePacks(settings: Settings, adult: boolean): PromptPack[] {
  return visiblePacks(adult).filter(p => settings.packs.includes(p.id))
}

export function newMatch(settings: Settings): Match {
  return { phase: 'setup', settings, prompt: '', round: 1, voter: 0, votes: [], results: [] }
}

/** Who `voter` may vote for. */
export function ballotOptions(settings: Settings, voter: number): number[] {
  return settings.players.map((_, i) => i).filter(i => settings.selfVote || i !== voter)
}

/** Votes per player. */
export function tally(votes: readonly number[], players: number): number[] {
  const counts = Array.from({ length: players }, () => 0)
  for (const target of votes) counts[target]! += 1
  return counts
}

/** Everyone tied for the most, or nobody when no one got any. */
export function leaders(counts: readonly number[]): number[] {
  const best = Math.max(0, ...counts)
  return best > 0 ? counts.flatMap((c, i) => c === best ? [i] : []) : []
}

/** True when the round just played was the match's last. */
export const lastRound = (match: Match) => match.settings.rounds > 0 && match.results.length >= match.settings.rounds

const isPlayer = (match: Match, i: number) => Number.isInteger(i) && i >= 0 && i < match.settings.players.length

export function reducer(match: Match, action: Action): Match {
  const { phase, settings } = match
  switch (action.type) {
    case 'configure':
      return phase === 'setup' ? newMatch(action.settings) : match
    case 'start':
      if ((phase !== 'setup' && phase !== 'awards') || settingsError(settings) || !action.prompt) return match
      return { ...newMatch(settings), phase: 'prompt', prompt: action.prompt }
    case 'swap':
      return phase === 'prompt' && action.prompt ? { ...match, prompt: action.prompt } : match
    case 'go':
      if (phase !== 'prompt') return match
      return settings.mode === 'point' ? { ...match, phase: 'point' } : { ...match, phase: 'handoff', voter: 0, votes: [] }
    case 'record': {
      const winners = [...new Set(action.winners)]
      if (phase !== 'point' || settings.mode !== 'point' || winners.length !== action.winners.length ||
          !winners.every(i => isPlayer(match, i))) return match
      winners.sort((a, b) => a - b)
      return { ...match, phase: 'result', results: [...match.results, { prompt: match.prompt, winners, counts: null }] }
    }
    case 'ready':
      return phase === 'handoff' ? { ...match, phase: 'ballot' } : match
    case 'vote': {
      if (phase !== 'ballot' || !ballotOptions(settings, match.voter).includes(action.target)) return match
      const votes = [...match.votes, action.target]
      const done = votes.length >= settings.players.length
      return { ...match, votes, phase: done ? 'counted' : 'handoff', voter: done ? match.voter : match.voter + 1 }
    }
    case 'reveal': {
      if (phase !== 'counted') return match
      const counts = tally(match.votes, settings.players.length)
      const result: RoundResult = { prompt: match.prompt, winners: leaders(counts), counts }
      return { ...match, phase: 'result', votes: [], results: [...match.results, result] }
    }
    case 'next':
      if (phase !== 'result') return match
      if (lastRound(match) || !action.prompt) return { ...match, phase: 'awards' }
      return { ...match, phase: 'prompt', prompt: action.prompt, round: match.round + 1, voter: 0, votes: [] }
    case 'finish':
      return phase === 'result' ? { ...match, phase: 'awards' } : match
    case 'setup':
      return newMatch(settings)
  }
}

export interface Award {
  player: number
  /** Prompts this player won, shared wins included. */
  wins: number
  /** Phone votes received across the match. */
  votes: number
  /** Their signature prompt: the one they won most often, then most clearly. Null with no wins. */
  title: string | null
  /** Everyone else who shared that win. */
  sharedWith: number[]
}

/**
 * End-of-match titles. Each player's title is the prompt they won most often; ties between prompts go
 * to an outright win over a shared one, then the bigger share of the votes, then the earlier prompt.
 */
export function awards(match: Match): { list: Award[]; top: number[] } {
  const { players } = match.settings
  const list = players.map((_, player): Award => {
    const won = match.results.filter(r => r.winners.includes(player))
    const votes = match.results.reduce((sum, r) => sum + (r.counts?.[player] ?? 0), 0)
    type Score = { times: number; solo: number; share: number; first: number; result: RoundResult }
    const byPrompt = new Map<string, Score>()
    won.forEach((result, first) => {
      const cast = result.counts?.reduce((a, b) => a + b, 0) ?? 0
      const share = result.counts && cast ? result.counts[player]! / cast : 1 / result.winners.length
      const solo = result.winners.length === 1 ? 1 : 0
      const seen = byPrompt.get(result.prompt)
      if (!seen) byPrompt.set(result.prompt, { times: 1, solo, share, first, result })
      else {
        seen.times += 1
        if (solo > seen.solo || (solo === seen.solo && share > seen.share)) Object.assign(seen, { solo, share, result })
      }
    })
    const best = [...byPrompt.values()].sort((a, b) =>
      b.times - a.times || b.solo - a.solo || b.share - a.share || a.first - b.first)[0]
    return {
      player, wins: won.length, votes, title: best?.result.prompt ?? null,
      sharedWith: best ? best.result.winners.filter(i => i !== player) : [],
    }
  })
  const most = Math.max(0, ...list.map(a => a.wins))
  const top = most > 0 ? list.filter(a => a.wins === most).map(a => a.player) : []
  list.sort((a, b) => b.wins - a.wins || b.votes - a.votes || a.player - b.player)
  return { list, top }
}

/** "Ana", "Ana and Ben", "Ana, Ben and Cris". */
export function joinNames(names: readonly string[]): string {
  return names.length < 3 ? names.join(' and ') : names.slice(0, -1).join(', ') + ' and ' + names.at(-1)
}
