import type { NumberDeck, NumberItem } from '../../content/prompts/higher-lower'
import { randomInt, type Random } from '../../shared/lib/rng'
import { playersError } from '../../shared/lib/players'
import { deckOf, decks, itemOf, visibleDecks } from './decks'

/**
 * Higher or Lower rules. The reducer is pure: `drawCard` makes every random choice and the result is
 * sent in the action, so tests can replay a match.
 */

export type Mode =
  /** Keep going until you miss. Longest run wins. */
  | 'streak'
  /** One guess each. A miss costs a life. Last one standing wins. */
  | 'survival'
  /** Everyone starts with the same points and bets on each guess. */
  | 'betting'

export interface Settings {
  players: string[]
  mode: Mode
  decks: string[]
  /** Hot Streak: turns each. */
  turns: number
  lives: number
  /** Betting: guesses each. */
  bets: number
}

export const modes: { id: Mode; name: string; emoji: string; min: number; note: string }[] = [
  { id: 'streak', name: 'Hot Streak', emoji: '🔥', min: 1, note: 'Keep guessing until you miss. It gets harder as you go. Longest streak wins.' },
  { id: 'survival', name: 'Last One Standing', emoji: '❤️', min: 2, note: 'One guess each, then pass the phone. A miss costs a life. Outlive everyone.' },
  { id: 'betting', name: 'Betting', emoji: '💰', min: 1, note: 'Bet points on every guess. Go all in if you’re sure. Go broke and you’re out.' },
]
export const modeOf = (id: Mode) => modes.find(m => m.id === id)!

export const playerLimits = [1, 12] as const
export const turnOptions = [1, 2, 3]
export const lifeOptions = [1, 2, 3]
export const betOptions = [5, 8, 12]
/** Stakes on offer, besides all in. */
export const stakes = [10, 25, 50]
export const startingBank = 100
/** A run ends here even if you never miss. */
export const streakCap = 20
/** Cards from one deck in a row before switching, outside Hot Streak. */
const chainLength = 5

export const initialSettings: Settings = {
  players: ['Player 1', 'Player 2'], mode: 'streak', turns: 1, lives: 2, bets: 5,
  decks: decks.filter(d => !d.offByDefault).map(d => d.id),
}

export function settingsError(s: Settings): string {
  const people = playersError(s.players, ...playerLimits)
  if (people) return people
  const mode = modes.find(m => m.id === s.mode)
  if (!mode) return 'Choose a mode.'
  if (s.players.length < mode.min) return `${mode.name} needs at least ${mode.min} players.`
  if (!turnOptions.includes(s.turns) || !lifeOptions.includes(s.lives) || !betOptions.includes(s.bets)) return 'Check the game settings.'
  if (!Array.isArray(s.decks)) return 'Choose at least one deck.'
  return ''
}

/** The chosen decks that can be played right now. */
export const activeDecks = (s: Settings, adult: boolean) => visibleDecks(adult).filter(d => s.decks.includes(d.id))

export interface Card { deck: string; /** Known number. */ left: string; /** Hidden number. */ right: string }

export type Phase = 'setup' | 'guess' | 'reveal' | 'results'

export interface Match {
  phase: Phase
  settings: Settings
  card: Card | null
  /** Whose guess it is. */
  player: number
  /** Correct guesses in the current run (Hot Streak) or cards played in a row from this deck. */
  run: number
  /** Guesses made this match. */
  played: number
  /** Turns (Hot Streak) or guesses taken, per player. */
  taken: number[]
  best: number[]
  right: number[]
  lives: number[]
  bank: number[]
  /** `deck/id` of everything shown this match. */
  seen: string[]
  last: { higher: boolean; correct: boolean; bet: number } | null
}

export type Action =
  | { type: 'configure'; settings: Settings }
  | { type: 'start'; card: Card }
  | { type: 'guess'; higher: boolean; bet?: number }
  /** The next card, or none when the match is over. */
  | { type: 'next'; card?: Card }
  | { type: 'finish' }
  | { type: 'setup' }

export function newMatch(settings: Settings): Match {
  const each = <T,>(value: T) => settings.players.map(() => value)
  return {
    phase: 'setup', settings, card: null, player: 0, run: 0, played: 0, taken: each(0), best: each(0), right: each(0),
    lives: each(settings.lives), bank: each(startingBank), seen: [], last: null,
  }
}

const key = (deck: string, id: string) => deck + '/' + id
const shown = (card: Card) => [key(card.deck, card.left), key(card.deck, card.right)]

/** True when two values are far enough apart to be a fair question. */
export function comparable(deck: NumberDeck, a: number, b: number): boolean {
  if (deck.unit === 'year' || deck.unit === 'rating') return Math.abs(a - b) >= deck.gap
  return Math.max(a, b) / Math.min(a, b) >= deck.gap
}

/** Can this player still make a guess? */
export function active(match: Match, player: number): boolean {
  const { mode, turns, bets } = match.settings
  return mode === 'streak' ? match.taken[player]! < turns
    : mode === 'survival' ? match.lives[player]! > 0
    : match.bank[player]! > 0 && match.taken[player]! < bets
}

/** Who guesses after this reveal, or undefined when the match is over. */
export function nextPlayer(match: Match): number | undefined {
  const count = match.settings.players.length
  const { mode } = match.settings
  if (mode === 'streak' && match.last?.correct && match.run < streakCap) return match.player
  const left = match.settings.players.map((_, i) => i).filter(i => active(match, i))
  if (mode === 'survival' && left.length <= 1) return undefined
  for (let step = 1; step <= count; step++) {
    const player = (match.player + step) % count
    if (left.includes(player)) return player
  }
  return undefined
}

/** How hard the next card should be, 0 (easy) to 1. Everyone climbs at the same pace. */
export function difficulty(match: Match): number {
  const { mode, players } = match.settings
  const step = mode === 'streak' ? match.run : Math.floor(match.played / players.length)
  return Math.min(1, step / 8)
}

/**
 * Draw the next card. A run keeps its deck and the number just revealed becomes the known one. A coin
 * flip decides if the answer is higher or lower, so always guessing one way never pays, and the
 * numbers get closer as the difficulty rises. Items seen in recent games come up less.
 */
export function drawCard(match: Match, choices: readonly NumberDeck[], random: Random, recent: readonly string[] = []): Card | undefined {
  if (!choices.length) return undefined
  const { mode } = match.settings
  const fresh = !match.card || (mode === 'streak' ? !match.last?.correct || match.run >= streakCap : match.run >= chainLength)
  const kept = fresh ? undefined : choices.find(d => d.id === match.card!.deck)
  const seen = new Set(match.seen)
  const stale = new Set(recent)
  // Change deck when there is another to change to.
  const others = choices.filter(d => d.id !== match.card?.deck)
  const pool = kept ? [kept, ...others] : others.length ? shuffled(others, random) : [...choices]
  for (const deck of pool) {
    let options = deck.items.filter(i => !seen.has(key(deck.id, i.id)))
    if (options.length < 6) options = deck.items
    let left: NumberItem
    if (deck === kept) left = itemOf(deck, match.card!.right)
    else {
      // Start from the middle of the deck so both answers are possible.
      const sorted = [...options].sort((a, b) => a.value - b.value)
      const edge = Math.floor(sorted.length * .2)
      left = sorted[edge + randomInt(sorted.length - 2 * edge, random)]!
    }
    const rivals = options.filter(i => i.id !== left.id && comparable(deck, i.value, left.value))
    const up = rivals.filter(i => i.value > left.value)
    const down = rivals.filter(i => i.value < left.value)
    if (!rivals.length) continue
    let side = !up.length ? down : !down.length ? up : random() < .5 ? up : down
    const unseen = side.filter(i => !stale.has(key(deck.id, i.id)))
    if (unseen.length >= 3) side = unseen
    side.sort((a, b) => Math.abs(a.value - left.value) - Math.abs(b.value - left.value))
    // Far apart when easy, close together when hard, with some spread either way.
    const at = .75 - .6 * difficulty(match) + (random() - .5) * .5
    const right = side[Math.floor(Math.max(0, Math.min(.999, at)) * side.length)]!
    return { deck: deck.id, left: left.id, right: right.id }
  }
  return undefined
}

function shuffled<T>(values: readonly T[], random: Random): T[] {
  const copy = [...values]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1, random)
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

/** Is the hidden number the bigger one? */
export function isHigher(card: Card): boolean {
  const deck = deckOf(card.deck)!
  return itemOf(deck, card.right).value > itemOf(deck, card.left).value
}

const put = (list: number[], index: number, value: number) => list.map((v, i) => i === index ? value : v)

export function reducer(match: Match, action: Action): Match {
  const { phase, settings: s, player } = match
  switch (action.type) {
    case 'configure':
      return phase === 'setup' ? newMatch(action.settings) : match
    case 'start':
      if ((phase !== 'setup' && phase !== 'results') || settingsError(s)) return match
      return { ...newMatch(s), phase: 'guess', card: action.card, seen: shown(action.card) }
    case 'guess': {
      if (phase !== 'guess' || !match.card) return match
      const bank = match.bank[player]!
      const bet = s.mode === 'betting' ? action.bet ?? 0 : 0
      if (s.mode === 'betting' && (!Number.isInteger(bet) || bet < 1 || bet > bank)) return match
      const correct = action.higher === isHigher(match.card)
      const streak = s.mode === 'streak'
      const run = streak ? match.run + Number(correct) : match.run + 1
      const over = !streak || !correct || run >= streakCap
      return {
        ...match, phase: 'reveal', run, played: match.played + 1, last: { higher: action.higher, correct, bet },
        taken: over ? put(match.taken, player, match.taken[player]! + 1) : match.taken,
        right: put(match.right, player, match.right[player]! + Number(correct)),
        best: streak ? put(match.best, player, Math.max(match.best[player]!, run)) : match.best,
        lives: s.mode === 'survival' && !correct ? put(match.lives, player, match.lives[player]! - 1) : match.lives,
        bank: put(match.bank, player, bank + (correct ? bet : -bet)),
      }
    }
    case 'next': {
      if (phase !== 'reveal') return match
      const next = nextPlayer(match)
      if (next === undefined || !action.card) return { ...match, phase: 'results' }
      const sameRun = s.mode === 'streak' ? match.last?.correct && match.run < streakCap : action.card.deck === match.card?.deck
      return {
        ...match, phase: 'guess', card: action.card, player: next, run: sameRun ? match.run : 0, last: null,
        seen: [...new Set([...match.seen, ...shown(action.card)])],
      }
    }
    case 'finish':
      return phase === 'reveal' ? { ...match, phase: 'results' } : match
    case 'setup':
      return newMatch(s)
  }
}

export interface Row { player: number; score: number; right: number }

/** Best first. Ties go to whoever got more right. */
export function standings(match: Match): Row[] {
  const { mode, players } = match.settings
  const score = mode === 'streak' ? match.best : mode === 'survival' ? match.lives : match.bank
  return players.map((_, player) => ({ player, score: score[player]!, right: match.right[player]! }))
    .sort((a, b) => b.score - a.score || b.right - a.right || a.player - b.player)
}

export function winners(match: Match): number[] {
  const [top, ...rest] = standings(match)
  if (!top || (!top.score && !top.right)) return []
  return [top, ...rest.filter(r => r.score === top.score && r.right === top.right)].map(r => r.player)
}
