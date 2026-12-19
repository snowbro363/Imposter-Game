export interface Entry { word: string; hint: string }
export interface Category {
  id: string
  name: string
  emoji: string
  color: string
  words: Entry[]
}

export interface Settings {
  names: string[]
  categories: string[]
  minutes: string
  loops: number
  imposters: number | null
  muted: boolean
}

export enum Phase {
  Setup, Reveal, Describe, Discuss, Handoff, Vote, Count, Guess, Elimination, Results,
}

export interface Deal {
  secret: Entry
  category: string
  spies: number[]
  order: number[]
}
export type Team = 'crew' | 'imposters'
export interface Game {
  settings: Settings
  phase: Phase
  score: { crew: number; imposters: number; points: Record<string, number> }
  round: number
  deal: Deal
  turn: number
  active: number[]
  ballots: number[][]
  eliminated: number | null
  outcome: 'tie' | 'innocent' | 'caught' | 'stolen' | null
  winner: Team | null
}

export type Action =
  | { type: 'configure'; settings: Settings }
  | { type: 'start'; deal: Deal }
  | { type: 'vote'; target: number }
  | { type: 'guess'; value: string }
  | { type: 'next' | 'setup' | 'sound' }
