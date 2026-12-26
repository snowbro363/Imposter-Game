import { rarePacks, type RarePack, type RarePrompt } from '../../content/prompts/rare-answer'
import { playersError } from '../../shared/lib/players'
import { levenshtein, normalize } from '../../shared/lib/text'

/**
 * Rare Answer rules. Everyone answers the same prompt. An answer someone else also gave is worth
 * nothing, one everybody thinks of is worth a little, and a rare one is worth the most. The app does
 * a first pass at matching answers and the group has the last word.
 */

/** `secret`: type answers in private. `loud`: everyone shouts at once and the group taps who was unique. */
export type Mode = 'secret' | 'loud'

export interface Settings {
  players: string[]
  mode: Mode
  rounds: number
  /** Seconds to type an answer, or 0 for no limit. */
  seconds: number
  packs: string[]
}

export const playerLimits = [2, 10] as const
export const roundOptions = [5, 8, 12]
export const secondOptions = [15, 25, 0]
export const maxAnswer = 40
export const points = { rare: 3, obvious: 1, same: 0, none: 0 } as const
/** What an answer turned out to be. */
export type Rarity = keyof typeof points

export const initialSettings: Settings = {
  players: ['Player 1', 'Player 2', 'Player 3'], mode: 'secret', rounds: 5, seconds: 25,
  packs: rarePacks.filter(p => !p.offByDefault).map(p => p.id),
}

export function settingsError(s: Settings): string {
  const people = playersError(s.players, ...playerLimits)
  if (people) return people
  if (s.mode !== 'secret' && s.mode !== 'loud') return 'Choose a mode.'
  if (s.mode === 'loud' && s.players.length < 3) return 'Out Loud needs at least 3 players.'
  if (!roundOptions.includes(s.rounds) || !secondOptions.includes(s.seconds)) return 'Check the game settings.'
  if (!Array.isArray(s.packs)) return 'Choose at least one pack.'
  return ''
}

export const visiblePacks = (adult: boolean): RarePack[] => rarePacks.filter(p => adult || p.audience !== 'adult')
export const activePacks = (s: Settings, adult: boolean) => visiblePacks(adult).filter(p => s.packs.includes(p.id))

/* Matching */

const numerals: Record<string, string> = { i: '1', ii: '2', iii: '3', iv: '4', v: '5' }
/** Lowercase letters and digits only. A closing Roman numeral becomes a digit, so "Rocky II" is "Rocky 2". */
const fold = (text: string) => normalize(text).replace(/ (i{1,3}|iv|v)$/, (_, n: string) => numerals[n]!).replace(/ /g, '')
/** Drop a plural s so "lion" and "lions" meet, but leave short words and "ss" alone. */
const singular = (word: string) => word.length > 3 && /[^s]s$/.test(word) ? word.slice(0, -1) : word

/**
 * The same answer, allowing for plurals, spacing, accents and small typos. Typos are only forgiven in
 * long words: "horse" and "house" are one letter apart and must not match.
 */
export function sameAnswer(a: string, b: string): boolean {
  const [x, y] = [singular(fold(a)), singular(fold(b))]
  if (!x || !y) return false
  if (x === y) return true
  // World War 1 is not World War 2, however close they look.
  if (x.replace(/\D/g, '') !== y.replace(/\D/g, '')) return false
  const length = Math.min(x.length, y.length)
  return levenshtein(x, y) <= (length >= 10 ? 2 : length >= 7 ? 1 : 0)
}

export const isObvious = (prompt: RarePrompt, answer: string) => prompt.obvious.some(forms => forms.some(form => sameAnswer(form, answer)))

export interface Group {
  /** Who gave it. */
  players: number[]
  /** The first wording given. */
  text: string
  /** The group ruled it out. */
  out: boolean
}

/** Put matching answers together. Blank answers are left out. */
export function groupAnswers(answers: readonly string[]): Group[] {
  const groups: Group[] = []
  answers.forEach((answer, player) => {
    const text = answer.trim()
    if (!fold(text)) return
    const match = groups.find(g => g.players.some(p => sameAnswer(answers[p]!, text)))
    if (match) match.players.push(player)
    else groups.push({ players: [player], text, out: false })
  })
  return groups
}

export function rarityOf(prompt: RarePrompt, group: Group): Rarity {
  return group.out ? 'none' : group.players.length > 1 ? 'same' : isObvious(prompt, group.text) ? 'obvious' : 'rare'
}

/* Match */

export type Phase =
  | 'setup'
  /** Everyone sees the prompt. */
  | 'prompt'
  /** Secret: hand the phone to the next player. */
  | 'handoff'
  | 'write'
  /** Out Loud: the countdown, then tap who had a unique answer. */
  | 'shout'
  /** Answers are out; the group can correct them. */
  | 'reveal'
  | 'scores'
  | 'results'

export interface Match {
  phase: Phase
  settings: Settings
  prompt: RarePrompt | null
  /** From 1. */
  round: number
  writer: number
  answers: string[]
  groups: Group[]
  /** Points won this round. */
  gained: number[]
  scores: number[]
  /** Rare answers given, for ties. */
  rare: number[]
}

export type Action =
  | { type: 'configure'; settings: Settings }
  | { type: 'start'; prompt: RarePrompt }
  | { type: 'swap'; prompt: RarePrompt }
  | { type: 'go' }
  | { type: 'ready' }
  | { type: 'answer'; text: string }
  /** Out Loud: everyone whose answer nobody else gave. */
  | { type: 'unique'; players: number[] }
  /** Rule an answer out, or back in. */
  | { type: 'toggle'; group: number }
  /** These are all the same answer. */
  | { type: 'merge'; groups: number[] }
  /** These were not the same answer after all. */
  | { type: 'split'; group: number }
  | { type: 'accept' }
  | { type: 'next'; prompt?: RarePrompt }
  | { type: 'setup' }

export function newMatch(settings: Settings): Match {
  const zero = settings.players.map(() => 0)
  return { phase: 'setup', settings, prompt: null, round: 1, writer: 0, answers: [], groups: [], gained: zero, scores: zero, rare: zero }
}

export const isFinal = (match: Match) => match.round >= match.settings.rounds
/** The last round counts double, so nobody is out of it early. */
export const multiplier = (match: Match) => isFinal(match) ? 2 : 1

function settle(match: Match, gained: number[], rare: number[]): Match {
  const times = multiplier(match)
  const won = gained.map(n => n * times)
  return { ...match, phase: 'scores', gained: won, scores: match.scores.map((n, i) => n + won[i]!), rare: match.rare.map((n, i) => n + rare[i]!) }
}

export function reducer(match: Match, action: Action): Match {
  const { phase, settings: s, prompt } = match
  const zero = s.players.map(() => 0)
  switch (action.type) {
    case 'configure':
      return phase === 'setup' ? newMatch(action.settings) : match
    case 'start':
      if ((phase !== 'setup' && phase !== 'results') || settingsError(s)) return match
      return { ...newMatch(s), phase: 'prompt', prompt: action.prompt }
    case 'swap':
      return phase === 'prompt' ? { ...match, prompt: action.prompt } : match
    case 'go':
      if (phase !== 'prompt') return match
      return { ...match, phase: s.mode === 'loud' ? 'shout' : 'handoff', writer: 0, answers: [], groups: [] }
    case 'ready':
      return phase === 'handoff' ? { ...match, phase: 'write' } : match
    case 'answer': {
      if (phase !== 'write') return match
      const answers = [...match.answers, action.text.slice(0, maxAnswer)]
      if (answers.length < s.players.length) return { ...match, answers, writer: match.writer + 1, phase: 'handoff' }
      return { ...match, answers, groups: groupAnswers(answers), phase: 'reveal' }
    }
    case 'unique': {
      if (phase !== 'shout') return match
      const won = zero.map((_, i) => Number(action.players.includes(i)))
      return settle(match, won, won)
    }
    case 'toggle':
      if (phase !== 'reveal' || !match.groups[action.group]) return match
      return { ...match, groups: match.groups.map((g, i) => i === action.group ? { ...g, out: !g.out } : g) }
    case 'merge': {
      const chosen = [...new Set(action.groups)].sort((a, b) => a - b)
      if (phase !== 'reveal' || chosen.length < 2 || chosen.some(i => !match.groups[i])) return match
      const [first, ...rest] = chosen as [number, ...number[]]
      const players = chosen.flatMap(i => match.groups[i]!.players).sort((a, b) => a - b)
      return { ...match, groups: match.groups.flatMap((g, i) => i === first ? [{ ...g, players }] : rest.includes(i) ? [] : [g]) }
    }
    case 'split': {
      const group = match.groups[action.group]
      if (phase !== 'reveal' || !group || group.players.length < 2) return match
      const parts = group.players.map(p => ({ players: [p], text: match.answers[p]!.trim(), out: false }))
      return { ...match, groups: match.groups.flatMap((g, i) => i === action.group ? parts : [g]) }
    }
    case 'accept': {
      if (phase !== 'reveal' || !prompt) return match
      const gained = [...zero]
      const rare = [...zero]
      for (const group of match.groups) {
        const rarity = rarityOf(prompt, group)
        for (const p of group.players) {
          gained[p] = points[rarity]
          if (rarity === 'rare') rare[p] = 1
        }
      }
      return settle(match, gained, rare)
    }
    case 'next':
      if (phase !== 'scores') return match
      if (isFinal(match) || !action.prompt) return { ...match, phase: 'results' }
      return { ...match, phase: 'prompt', prompt: action.prompt, round: match.round + 1, answers: [], groups: [], gained: zero }
    case 'setup':
      return newMatch(s)
  }
}

/** Best first. Ties go to more rare answers. */
export function standings(match: Match) {
  return match.settings.players.map((_, player) => ({ player, score: match.scores[player]!, rare: match.rare[player]! }))
    .sort((a, b) => b.score - a.score || b.rare - a.rare || a.player - b.player)
}

export function winners(match: Match): number[] {
  const table = standings(match)
  const top = table[0]
  return top && top.score > 0 ? table.filter(r => r.score === top.score && r.rare === top.rare).map(r => r.player) : []
}
