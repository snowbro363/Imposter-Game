import type { Entry } from '../../../content/schema'

export type { Category, Entry } from '../../../content/schema'

export interface Settings {
  names: string[]
  categories: string[]
  minutes: string
  loops: number
  imposters: number | null
  inPerson: boolean
}

export enum Phase {
  Setup, Reveal, Describe, Discuss, Handoff, Vote, InPerson, Count, Guess, Elimination, Results,
}

export interface Deal {
  secret: Entry
  category: string
  spies: number[]
  order: number[]
}
export type Team = 'crew' | 'imposters'
export type Ballot = { counts: number[] } | { inPerson: number | null }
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
  eliminated: number | null
  outcome: 'tie' | 'innocent' | 'caught' | 'stolen' | null
  winner: Team | null
}

export type Action =
  | { type: 'configure'; settings: Settings }
  | { type: 'start'; deal: Deal }
  | { type: 'vote'; target: number }
  | { type: 'inPersonResult'; target: number | null }
  | { type: 'switchVoting' }
  | { type: 'guess'; value: string }
  | { type: 'next' | 'setup' }
