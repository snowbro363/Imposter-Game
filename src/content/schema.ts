/** Shared content types. Every game reads words and prompts through these shapes. */

/** 1 = easy and well known, 2 = medium, 3 = hard or niche. */
export type Level = 1 | 2 | 3

/** Who may see a piece of content. `adult` only appears after the 18+ preference is confirmed. */
export type Audience = 'all' | 'adult'

export interface Entry {
  /** The answer, as shown to players. Unique across the whole bank. */
  word: string
  /** Vague hint for the imposter, 1–4 words, never containing the answer. */
  hint: string
  /** Optional clearer hint for the "Clear" hint level. Same rules as `hint`. */
  clue?: string
  /** Other accepted spellings for guess checks, e.g. "Monsters Inc" for "Monsters, Inc.". */
  aliases?: string[]
  level: Level
  /** Optional Tagalog/Taglish hint. */
  tl?: string
}

export interface Category {
  id: string
  name: string
  emoji: string
  color: string
  audience: Audience
  words: Entry[]
}

export interface CategoryGroup {
  name: string
  categories: Category[]
}

/** A deck of plain prompts (Charades, Word Bomb, Most Likely To…). */
export interface PromptPack {
  id: string
  name: string
  emoji: string
  audience?: Audience
  /** Left out of a new setup until someone picks it: the family-safe decks and plain word lists. */
  offByDefault?: boolean
  prompts: string[]
}

/**
 * The packs a new setup starts with. 18+ packs are included: they stay hidden and unplayed until the
 * 18+ switch is on, and then join in without another tap.
 */
export function defaultPacks(packs: readonly { id: string; offByDefault?: boolean }[]): string[] {
  return packs.filter(p => !p.offByDefault).map(p => p.id)
}
