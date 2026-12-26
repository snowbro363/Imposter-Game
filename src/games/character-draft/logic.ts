import type { DraftQuestion } from '../../content/prompts/draft-questions'
import { universes } from '../../content/universes'
import { statIds, type Character, type StatId, type Tier, type Universe } from '../../content/universes/types'
import { randomInt, weightedSample, type Random } from '../../shared/lib/rng'
import { shuffle } from '../../shared/lib/shuffle'

/**
 * Character Draft rules. The reducer is pure: `makePlan` and `drawOffer` do every random draw and
 * their results are sent in actions, so tests can replay a match exactly.
 */

export type Mode =
  /** Put one character in each stat slot to build a single hero. */
  | 'build'
  /** Draft a five-person team, one character per role. */
  | 'team'
  /** Two players get a character each and argue; the group picks the winner. */
  | 'versus'
  /** Rank five characters one by one without knowing who comes next. */
  | 'ranking'

export type Pick = 'one' | 'three'
export type Judge = 'score' | 'friends'
export type Luck = 'balanced' | 'random'

export interface Settings {
  players: string[]
  universe: string
  mode: Mode
  /** Characters shown per roll: keep the one you stop on, or choose one of three. */
  pick: Pick
  /** `balanced` deals everyone the same mix of strong and weak characters, in a random order. */
  luck: Luck
  /** Re-rolls per player for the whole match. */
  rerolls: number
  /** Build and team: ratings decide, or the group argues it out and votes. */
  judge: Judge
  /** Blind Ranking rounds. */
  rankings: number
  /** Who's Better match-ups. */
  duels: number
  /** Seconds to argue per match-up, or 0 for no timer. */
  debate: number
}

export const modes: { id: Mode; name: string; emoji: string; note: string; min: number }[] = [
  { id: 'build', name: 'Build a Hero', emoji: '🧬', min: 1,
    note: 'Stop the roll, then lock that character into Strength, Speed, Intellect or another stat. Best combined hero wins.' },
  { id: 'team', name: 'Team Draft', emoji: '🛡️', min: 2,
    note: 'Draft a Captain, Tank, Powerhouse, Speedster and Fighter. Once someone takes a character, nobody else can.' },
  { id: 'versus', name: 'Who’s Better', emoji: '⚔️', min: 3,
    note: 'Two players roll a character each and argue their case. Everyone else votes.' },
  { id: 'ranking', name: 'Blind Ranking', emoji: '🔢', min: 1,
    note: 'Characters roll one at a time. Rank each from 1 to 5 before you see the next.' },
]
export const modeOf = (id: Mode) => modes.find(m => m.id === id)!

export const playerLimits = [1, 8] as const
export const rerollOptions = [0, 1, 2]
export const rankingOptions = [1, 2, 3]
export const duelOptions = [5, 10, 15]
export const debateOptions = [0, 30, 60]

export const initialSettings: Settings = {
  players: ['Player 1', 'Player 2'], universe: 'marvel', mode: 'build', pick: 'one', luck: 'balanced', rerolls: 1,
  judge: 'score', rankings: 1, duels: 5, debate: 30,
}

export const universeOf = (s: Settings): Universe => universes.find(u => u.id === s.universe) ?? universes[0]!
export const characterOf = (universe: Universe, id: string): Character => universe.characters.find(c => c.id === id)!

const validName = (name: unknown) => typeof name === 'string' && name.trim() !== '' && name.length <= 24

export function settingsError(s: Settings): string {
  const [low, high] = playerLimits
  if (!Array.isArray(s.players) || s.players.length < low || s.players.length > high) return `Add ${low} to ${high} players.`
  if (!s.players.every(validName)) return 'Give every player a name.'
  if (new Set(s.players.map(p => p.trim().toLowerCase())).size !== s.players.length) return 'Give each player a different name.'
  const mode = modes.find(m => m.id === s.mode)
  if (!mode) return 'Choose a mode.'
  if (s.players.length < mode.min) return `${mode.name} needs at least ${mode.min} players.`
  if (!universes.some(u => u.id === s.universe)) return 'Choose a universe.'
  if ((s.pick !== 'one' && s.pick !== 'three') || (s.luck !== 'balanced' && s.luck !== 'random') ||
      (s.judge !== 'score' && s.judge !== 'friends') || !rerollOptions.includes(s.rerolls) ||
      !rankingOptions.includes(s.rankings) || !duelOptions.includes(s.duels) || !debateOptions.includes(s.debate))
    return 'Check the game settings.'
  return ''
}

/* Slots and scoring */

export interface Slot {
  id: string
  name: string
  /** How much each stat counts toward the slot's value. Adds up to 1. */
  weights: Partial<Record<StatId, number>>
}

export const statNames: Record<StatId, string> = {
  strength: 'Strength', speed: 'Speed', intellect: 'Intellect', durability: 'Durability', powers: 'Powers', fighting: 'Fighting',
}

const buildSlots: Slot[] = statIds.map(id => ({ id, name: statNames[id], weights: { [id]: 1 } }))
const teamSlots: Slot[] = [
  { id: 'captain', name: 'Captain', weights: { intellect: .7, fighting: .3 } },
  { id: 'tank', name: 'Tank', weights: { durability: .6, strength: .4 } },
  { id: 'powerhouse', name: 'Powerhouse', weights: { powers: .8, strength: .2 } },
  { id: 'speedster', name: 'Speedster', weights: { speed: .8, powers: .2 } },
  { id: 'fighter', name: 'Fighter', weights: { fighting: .8, strength: .2 } },
]
const rankSlots: Slot[] = [1, 2, 3, 4, 5].map(n => ({ id: 'rank-' + n, name: '#' + n, weights: {} }))

export function slotsOf(mode: Mode): Slot[] {
  return mode === 'build' ? buildSlots : mode === 'team' ? teamSlots : mode === 'ranking' ? rankSlots : []
}

export const slotHint = (slot: Slot) => Object.keys(slot.weights).map(id => statNames[id as StatId]).join(' + ')

export function slotValue(character: Character, slot: Slot): number {
  let value = 0
  for (const [stat, weight] of Object.entries(slot.weights)) value += character.stats[stat as StatId] * weight
  return Math.round(value)
}

export type Topic = 'overall' | StatId
export const topicName = (topic: Topic) => topic === 'overall' ? 'overall power' : statNames[topic].toLowerCase()
export const topicValue = (character: Character, topic: Topic) =>
  topic === 'overall' ? character.overall : character.stats[topic]

export const chemistryStep = 5

/** Teammates who belong together: +5 for each extra member of the lineup's most common team. */
export function chemistry(universe: Universe, characters: readonly Character[]): { team: string; count: number; bonus: number } | null {
  let best: { team: string; count: number; bonus: number } | null = null
  for (const [id, team] of Object.entries(universe.teams)) {
    const count = characters.filter(c => c.teams.includes(id)).length
    if (count > 1 && count > (best?.count ?? 0)) best = { team, count, bonus: (count - 1) * chemistryStep }
  }
  return best
}

function permutations(size: number): number[][] {
  if (size === 0) return [[]]
  return permutations(size - 1).flatMap(rest =>
    Array.from({ length: size }, (_, at) => [...rest.slice(0, at), size - 1, ...rest.slice(at)]))
}

/** The highest-scoring way to place these characters in these slots, as the character for each slot. */
export function bestLineup(characters: readonly Character[], slots: readonly Slot[]): { lineup: Character[]; total: number } {
  let best = { lineup: [...characters], total: -1 }
  for (const order of permutations(characters.length)) {
    const total = order.reduce((sum, c, slot) => sum + slotValue(characters[c]!, slots[slot]!), 0)
    if (total > best.total) best = { lineup: order.map(c => characters[c]!), total }
  }
  return best
}

/** 0–100: ten points for every pair placed the right way round. Equal ratings always count as right. */
export function rankingScore(characters: readonly Character[], topic: Topic): number {
  let right = 0
  let pairs = 0
  characters.forEach((a, i) => characters.slice(i + 1).forEach(b => {
    pairs++
    if (topicValue(a, topic) >= topicValue(b, topic)) right++
  }))
  return pairs ? Math.round(right / pairs * 100) : 0
}

/* Match */

export type Phase =
  | 'setup'
  /** Waiting for a roll, or rolling. */
  | 'roll'
  /** A character has landed: choose a slot (or roll again). */
  | 'place'
  /** The slot is locked and its rating shown. */
  | 'placed'
  /** Who's Better: argue, then record the group's vote. */
  | 'debate'
  | 'judged'
  /** Friends decide: every lineup is on show, without ratings. */
  | 'verdict'
  | 'results'

export interface Duel { players: [number, number]; question: DraftQuestion }

/** Every random choice made before the first roll. */
export interface Plan {
  /** Whose turn it is, turn by turn. Empty in Who's Better. */
  order: number[]
  /** Balanced luck: the tier each player gets on each of their turns, per reel. */
  tiers: Tier[][][]
  /** Blind Ranking: what each round ranks by. */
  topics: Topic[]
  duels: Duel[]
}

export interface Match extends Plan {
  phase: Phase
  settings: Settings
  /** Index into `order`, or into `duels`. */
  turn: number
  /** Characters on offer now. */
  offer: string[]
  /** Character id per slot, per player. */
  boards: (string | null)[][]
  rerolls: number[]
  /** Everyone shown this match, so new faces come first. */
  seen: string[]
  /** Slot filled last, for the reveal. */
  last: number
  /** Blind Ranking points, or match-ups won. */
  points: number[]
  /** Who's Better: result of each match-up. `winner` is 0, 1 or null for a draw. */
  log: { characters: [string, string]; winner: 0 | 1 | null }[]
  /** Friends decide: who the group chose. */
  crowned: number[]
}

export type Action =
  | { type: 'configure'; settings: Settings }
  | { type: 'start'; plan: Plan }
  | { type: 'offer'; ids: string[] }
  | { type: 'reroll' }
  | { type: 'place'; id: string; slot: number }
  | { type: 'judge'; winner: 0 | 1 | null }
  | { type: 'next' }
  | { type: 'crown'; players: number[] }
  | { type: 'setup' }

const emptyPlan: Plan = { order: [], tiers: [], topics: [], duels: [] }

export function newMatch(settings: Settings): Match {
  return { ...emptyPlan, phase: 'setup', settings, turn: 0, offer: [], boards: [], rerolls: [], seen: [], last: -1, points: [], log: [], crowned: [] }
}

const emptyBoard = (mode: Mode) => slotsOf(mode).map(() => null)
export const reelsOf = (s: Settings) => s.mode === 'versus' ? 2 : s.mode === 'ranking' || s.pick === 'one' ? 1 : 3
/** Friends can only decide between lineups, and only when there is more than one. */
export const friendsJudge = (s: Settings) => s.judge === 'friends' && s.players.length > 1 && (s.mode === 'build' || s.mode === 'team')
export const canReroll = (s: Settings) => s.mode === 'build' || s.mode === 'team'

export const currentPlayer = (match: Match) => match.order[match.turn] ?? 0
export const rankingRound = (match: Match) =>
  Math.min(match.topics.length - 1, Math.floor(match.turn / (match.settings.players.length * rankSlots.length)))
export const currentTopic = (match: Match): Topic => match.topics[rankingRound(match)] ?? 'overall'
export const isLastTurn = (match: Match) =>
  match.turn + 1 >= (match.settings.mode === 'versus' ? match.duels : match.order).length

/** What each mix of tiers looks like. Everyone gets this mix, shuffled. */
const tierMix = (slots: number): Tier[] => slots === 6 ? ['S', 'A', 'A', 'B', 'B', 'C'] : ['S', 'A', 'B', 'B', 'C']

/** Pair players up so everyone argues equally often and pairs repeat as late as possible. */
export function pairUp(players: number, count: number, random: Random): [number, number][] {
  const played = Array.from({ length: players }, () => 0)
  const met = new Map<string, number>()
  const pairs: [number, number][] = []
  for (let n = 0; n < count; n++) {
    const options: { pair: [number, number]; cost: number }[] = []
    for (let a = 0; a < players; a++) for (let b = a + 1; b < players; b++) {
      const before = pairs.at(-1)
      const repeat = before && (before.includes(a) || before.includes(b)) ? 1 : 0
      // Turns played matter most, then repeat meetings, then giving the last pair a rest.
      const spread = played[a]! ** 2 + played[b]! ** 2
      options.push({ pair: [a, b], cost: spread * 100 + (met.get(a + '-' + b) ?? 0) * 10 + repeat })
    }
    const low = Math.min(...options.map(o => o.cost))
    const cheapest = options.filter(o => o.cost === low)
    const [a, b] = cheapest[randomInt(cheapest.length, random)]!.pair
    played[a]!++
    played[b]!++
    met.set(a + '-' + b, (met.get(a + '-' + b) ?? 0) + 1)
    pairs.push(random() < .5 ? [a, b] : [b, a])
  }
  return pairs
}

export function makePlan(s: Settings, questions: readonly DraftQuestion[], random: Random): Plan {
  if (s.mode === 'versus') {
    return { ...emptyPlan, duels: pairUp(s.players.length, s.duels, random)
      .map((players, i) => ({ players, question: questions[i % questions.length]! })) }
  }
  const size = slotsOf(s.mode).length
  const seats = shuffle(s.players.map((_, i) => i), random)
  const rounds = s.mode === 'ranking' ? s.rankings : 1
  const order = s.mode === 'ranking'
    // One player ranks all five in a row, so nobody passes the phone mid-ranking.
    ? Array.from({ length: rounds }, () => seats.flatMap(p => rankSlots.map(() => p))).flat()
    // Snake order: whoever picks last in one round picks first in the next.
    : Array.from({ length: size }, (_, round) => round % 2 ? [...seats].reverse() : seats).flat()
  const tiers = s.players.map(() => {
    const reels = Array.from({ length: reelsOf(s) }, () =>
      Array.from({ length: rounds }, () => shuffle(tierMix(size), random)).flat())
    return reels[0]!.map((_, turn) => reels.map(reel => reel[turn]!))
  })
  const topics: Topic[] = s.mode === 'ranking' ? ['overall', ...shuffle(statIds, random)].slice(0, rounds) as Topic[] : []
  return { ...emptyPlan, order, tiers, topics }
}

const tierOrder: Tier[] = ['S', 'A', 'B', 'C']

/**
 * Draw the characters for the current roll. Nobody already on a board can come up. Within what is
 * left, characters not yet shown this match or in recent matches are more likely.
 */
export function drawOffer(match: Match, random: Random, recent: readonly string[] = []): string[] {
  const { settings: s } = match
  const { characters } = universeOf(s)
  const taken = new Set(match.boards.flat().filter(id => id !== null))
  const seen = new Set(match.seen)
  const stale = new Set(recent)
  const weight = (c: Character) => (seen.has(c.id) ? .08 : 1) * (stale.has(c.id) ? .35 : 1)
  const pool = characters.filter(c => !taken.has(c.id))
  const draw = (from: Character[], w = weight) => weightedSample(from, 1, w, random)[0]!

  if (s.mode === 'versus') {
    const first = draw(pool)
    // A close match-up makes a better argument, so favor someone of similar power.
    const gap = (c: Character) => Math.abs(c.overall - first.overall)
    const second = draw(pool.filter(c => c !== first), c => weight(c) * Math.exp(-((gap(c) / 9) ** 2)))
    return [first.id, second.id]
  }

  const player = currentPlayer(match)
  const turnsTaken = match.order.slice(0, match.turn).filter(p => p === player).length
  // Rolling again is always a fresh, unbalanced draw: the same odds for everyone.
  const rerolled = match.offer.length > 0
  const tiers = s.luck === 'balanced' && !rerolled ? match.tiers[player]?.[turnsTaken] : undefined
  const chosen: Character[] = []
  for (let reel = 0; reel < reelsOf(s); reel++) {
    let from = pool.filter(c => !chosen.includes(c) && !(rerolled && match.offer.includes(c.id)))
    if (s.mode === 'ranking') {
      // Keep ratings apart so the "right" order is never a coin toss.
      const topic = currentTopic(match)
      const placed = match.boards[player]!.filter(id => id !== null).map(id => topicValue(characterOf(universeOf(s), id), topic))
      const clear = from.filter(c => placed.every(v => Math.abs(v - topicValue(c, topic)) >= 4))
      if (clear.length) from = clear
    }
    const tier = tiers?.[reel]
    if (tier) {
      // If a tier ever runs dry, use the nearest one.
      const nearest = [...tierOrder].sort((a, b) =>
        Math.abs(tierOrder.indexOf(a) - tierOrder.indexOf(tier)) - Math.abs(tierOrder.indexOf(b) - tierOrder.indexOf(tier)))
      const found = nearest.find(t => from.some(c => c.tier === t))
      from = from.filter(c => c.tier === found)
    }
    chosen.push(draw(from))
  }
  return chosen.map(c => c.id)
}

export function reducer(match: Match, action: Action): Match {
  const { phase, settings: s } = match
  switch (action.type) {
    case 'configure':
      return phase === 'setup' ? newMatch(action.settings) : match
    case 'start': {
      if ((phase !== 'setup' && phase !== 'results') || settingsError(s)) return match
      return {
        ...newMatch(s), ...action.plan, phase: 'roll', boards: s.players.map(() => emptyBoard(s.mode)),
        rerolls: s.players.map(() => canReroll(s) ? s.rerolls : 0), points: s.players.map(() => 0),
      }
    }
    case 'offer': {
      const { ids } = action
      const taken = match.boards.flat()
      if (phase !== 'roll' || ids.length !== reelsOf(s) || new Set(ids).size !== ids.length || ids.some(id => taken.includes(id)))
        return match
      return { ...match, phase: s.mode === 'versus' ? 'debate' : 'place', offer: ids, seen: [...new Set([...match.seen, ...ids])] }
    }
    case 'reroll': {
      const player = currentPlayer(match)
      if (phase !== 'place' || !match.rerolls[player]) return match
      // The old offer stays until the new one lands, so it cannot come straight back.
      return { ...match, phase: 'roll', rerolls: match.rerolls.map((n, i) => i === player ? n - 1 : n) }
    }
    case 'place': {
      const player = currentPlayer(match)
      const board = match.boards[player]
      if (phase !== 'place' || !match.offer.includes(action.id) || board?.[action.slot] !== null) return match
      const filled = board.map((id, i) => i === action.slot ? action.id : id)
      const next = { ...match, offer: [], last: action.slot, boards: match.boards.map((b, i) => i === player ? filled : b) }
      if (s.mode !== 'ranking') return { ...next, phase: 'placed' }
      if (filled.includes(null)) return { ...next, phase: 'roll', turn: match.turn + 1 }
      const score = rankingScore(filled.map(id => characterOf(universeOf(s), id!)), currentTopic(match))
      return { ...next, phase: 'placed', points: match.points.map((n, i) => i === player ? n + score : n) }
    }
    case 'judge': {
      const duel = match.duels[match.turn]
      if (phase !== 'debate' || !duel) return match
      const winner = action.winner === null ? -1 : duel.players[action.winner]
      return {
        ...match, phase: 'judged', points: match.points.map((n, i) => i === winner ? n + 1 : n),
        log: [...match.log, { characters: [match.offer[0]!, match.offer[1]!], winner: action.winner }],
      }
    }
    case 'next': {
      if (phase !== 'placed' && phase !== 'judged') return match
      if (isLastTurn(match)) return { ...match, offer: [], phase: friendsJudge(s) ? 'verdict' : 'results' }
      const turn = match.turn + 1
      // A new ranking starts on a clean board.
      const boards = s.mode === 'ranking' ? match.boards.map((b, i) => i === match.order[turn] ? emptyBoard(s.mode) : b) : match.boards
      return { ...match, phase: 'roll', turn, offer: [], last: -1, boards }
    }
    case 'crown': {
      const players = [...new Set(action.players)]
      if (phase !== 'verdict' || !players.length || players.some(p => !s.players[p])) return match
      return { ...match, phase: 'results', crowned: players }
    }
    case 'setup':
      return newMatch(s)
  }
}

export interface Standing {
  player: number
  /** What the ratings give them. */
  score: number
  /** The highest possible score, for a percentage. */
  max: number
  lineup: Character[]
  /** The best score these same characters could have made. */
  best: number
  chemistry: ReturnType<typeof chemistry>
}

/** Every player, best score first. */
export function standings(match: Match): Standing[] {
  const { settings: s } = match
  const universe = universeOf(s)
  const slots = slotsOf(s.mode)
  return s.players.map((_, player): Standing => {
    const lineup = (match.boards[player] ?? []).filter(id => id !== null).map(id => characterOf(universe, id))
    if (s.mode === 'versus' || s.mode === 'ranking') {
      const max = s.mode === 'versus' ? match.duels.filter(d => d.players.includes(player)).length : s.rankings * 100
      return { player, score: match.points[player] ?? 0, max, lineup, best: max, chemistry: null }
    }
    const bond = s.mode === 'team' ? chemistry(universe, lineup) : null
    const bonus = bond?.bonus ?? 0
    const placed = lineup.reduce((sum, c, i) => sum + slotValue(c, slots[i]!), 0)
    return { player, score: placed + bonus, max: slots.length * 100, lineup, best: bestLineup(lineup, slots).total + bonus, chemistry: bond }
  }).sort((a, b) => b.score - a.score || a.player - b.player)
}

/** Who won: the group's choice if friends decide, otherwise everyone tied for the top score. */
export function winners(match: Match, table = standings(match)): number[] {
  if (match.crowned.length) return match.crowned
  const top = table[0]?.score ?? 0
  return top > 0 ? table.filter(r => r.score === top).map(r => r.player) : []
}

const ranks: [min: number, name: string][] = [[88, 'Cosmic'], [80, 'Legendary'], [70, 'Heroic'], [58, 'Solid'], [0, 'Needs training']]
export const rankName = (score: number, max: number) => ranks.find(([min]) => score / max * 100 >= min)?.[1] ?? 'Needs training'
