/** Data a draft universe needs. Marvel is the first; another universe is one more file like it. */

export const statIds = ['strength', 'speed', 'intellect', 'durability', 'powers', 'fighting'] as const
export type StatId = typeof statIds[number]
export type Stats = Record<StatId, number>

/** Luck tiers, from the strongest characters down. */
export type Tier = 'S' | 'A' | 'B' | 'C'

export interface Character {
  id: string
  name: string
  /** What they do, in a few words, for players who don't know them. */
  blurb: string
  stats: Stats
  /** How they'd do in an all-out fight, 1–100. Not an average: one huge power can outweigh weak stats. */
  overall: number
  tier: Tier
  /** Team ids, for chemistry. */
  teams: string[]
}

export interface Universe {
  id: string
  name: string
  /** Display name of each team id. */
  teams: Record<string, string>
  characters: Character[]
  /** Portrait URL. `small` is for the rolling reel, `large` for a card. */
  portrait: (id: string, size: 'small' | 'large') => string
  /** Shown in the rules and setup. */
  credit: string
}

export const tierOf = (overall: number): Tier => overall >= 88 ? 'S' : overall >= 72 ? 'A' : overall >= 55 ? 'B' : 'C'

/**
 * Read a roster written one character per line:
 * `id | Name | str spd int dur pow fgt | overall | team,team | blurb`
 */
export function parseRoster(text: string): Character[] {
  return text.trim().split('\n').map(line => {
    const [id = '', name = '', numbers = '', overall = '', teams = '', blurb = ''] = line.split('|').map(part => part.trim())
    const values = numbers.split(/\s+/).map(Number)
    const stats = Object.fromEntries(statIds.map((stat, i) => [stat, values[i]])) as Stats
    return { id, name, blurb, stats, overall: Number(overall), tier: tierOf(Number(overall)), teams: teams ? teams.split(',') : [] }
  })
}
