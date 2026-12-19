import type { Entry } from '../../../content/schema'

export type { Category, Entry } from '../../../content/schema'

/** Easy = level 1 only, Mixed = every level, Hard = levels 2 and 3. */
export type Difficulty = 'easy' | 'mixed' | 'hard'
/** What the imposter's card shows: nothing, the vague `hint`, or the clearer `clue`. */
export type HintLevel = 'none' | 'vague' | 'clear'
/** What a tied vote does: one revote among the tied players, or an immediate imposter win. */
export type TieRule = 'revote' | 'imposters'

export interface Settings {
  names: string[]
  categories: string[]
  minutes: string
  loops: number
  imposters: number | null
  inPerson: boolean
  difficulty: Difficulty
  hints: HintLevel
  /** Show the Tagalog/Taglish hint when an entry has one. */
  taglish: boolean
  tieRule: TieRule
}

export enum Phase {
  // Append new phases at the end: the numbers appear in screen keys.
  Setup, Reveal, Describe, Discuss, Handoff, Vote, InPerson, Count, Guess, Elimination, Results, Tie,
}

export interface Deal {
  secret: Entry
  category: string
  spies: number[]
  /** Clue order. It always starts with a crew member. */
  order: number[]
  /** True when every selected word had been played, so the word history started over. */
  reshuffled?: boolean
}
export type Team = 'crew' | 'imposters'
/**
 * One vote. Phone votes keep every player's count; in-person votes keep the group's decision.
 * `revote` marks the second vote after a tie, `tied` lists who tied in person (when entered).
 */
export type Ballot =
  | { counts: number[]; revote?: boolean }
  | { inPerson: number | null; tied?: number[]; revote?: boolean }
export interface Score { crew: number; imposters: number; points: Record<string, number> }
export interface Game {
  settings: Settings
  phase: Phase
  score: Score
  round: number
  deal: Deal
  turn: number
  active: number[]
  tally: number[]
  ballots: Ballot[]
  /** During a revote, the tied players: the only ones who can be voted out. */
  revote: number[] | null
  eliminated: number | null
  outcome: 'tie' | 'innocent' | 'caught' | 'stolen' | null
  winner: Team | null
}

export type Action =
  | { type: 'configure'; settings: Settings }
  | { type: 'start'; deal: Deal }
  | { type: 'vote'; target: number }
  /** `target: null` is a tie. `tied` names the tied players so a revote can be limited to them. */
  | { type: 'inPersonResult'; target: number | null; tied?: number[] }
  | { type: 'switchVoting' }
  | { type: 'guess'; value: string }
  | { type: 'next' | 'setup' }
