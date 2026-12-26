import { numberDecks, type NumberDeck } from '../../content/prompts/higher-lower'
import { universes } from '../../content/universes'

const emoji: Record<string, string> = { marvel: '🦸', anime: '🍥' }

/** Character Draft's rosters as decks, so its ratings can start arguments here too. */
const power: NumberDeck[] = universes.map(universe => ({
  id: 'power-' + universe.id, name: universe.name + ' Power', emoji: emoji[universe.id] ?? '💥',
  ask: 'Who is more powerful?', more: 'Stronger', less: 'Weaker', unit: 'rating', gap: 4,
  source: 'Overall ratings from Character Draft. ' + universe.credit,
  items: universe.characters.map(c => ({ id: c.id, name: c.name, value: c.overall })),
}))

export const decks: NumberDeck[] = [...numberDecks.slice(0, 3), ...power, ...numberDecks.slice(3)]

export const deckOf = (id: string) => decks.find(d => d.id === id)
export const itemOf = (deck: NumberDeck, id: string) => deck.items.find(i => i.id === id)!

/** The roster behind a power deck, for portraits. */
export const universeFor = (deck: NumberDeck) => universes.find(u => deck.id === 'power-' + u.id)

/** Decks a player can pick, with 18+ ones only when the gate is on. */
export const visibleDecks = (adult: boolean) => decks.filter(d => adult || d.audience !== 'adult')

const plain = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

export function format(value: number, unit: NumberDeck['unit']): string {
  const short = value >= 1e9 ? plain.format(Math.round(value / 1e7) / 100) + ' billion'
    : value >= 1e6 ? plain.format(Math.round(value / 1e5) / 10) + ' million' : plain.format(value)
  switch (unit) {
    case 'usd': return '$' + (value >= 1e9 ? (value / 1e9).toFixed(2) + ' billion' : short)
    case 'year': return String(Math.round(value))
    case 'metres': return plain.format(value) + ' m'
    case 'cm': return plain.format(value) + ' cm'
    case 'kcal': return plain.format(value) + ' kcal'
    case 'rating': return plain.format(value) + ' / 100'
    case 'people': return value >= 1e9 ? (value / 1e9).toFixed(2) + ' billion' : short
  }
}
