import { foreheadPacks } from '../../content/prompts/forehead'
import { visibleCategories } from '../../content/words'
import { drawManyFromBag, readHistory, writeHistory } from '../../shared/lib/bag'
import type { Random } from '../../shared/lib/rng'
import { shuffle } from '../../shared/lib/shuffle'
import type { ForeheadSettings } from './logic'

export interface DeckPack {
  id: string
  name: string
  emoji: string
  /** `noo`: made for this game. `bank`: an Imposter word category. */
  source: 'noo' | 'bank'
  cards: string[]
}

/** Every deck players can pick, honouring the 18+ preference. Word categories keep easy and medium words. */
export function deckPacks(adultContent: boolean): DeckPack[] {
  const own = foreheadPacks
    .filter(pack => adultContent || pack.audience !== 'adult')
    .map(pack => ({ id: pack.id, name: pack.name, emoji: pack.emoji, source: 'noo' as const, cards: pack.prompts }))
  const bank = visibleCategories(adultContent).map(category => ({
    id: category.id, name: category.name, emoji: category.emoji, source: 'bank' as const,
    cards: category.words.filter(word => word.level <= 2).map(word => word.word),
  }))
  return [...own, ...bank].filter(pack => pack.cards.length)
}

export const historyKey = (packId: string) => 'forehead.' + packId

/** Cards to draw for a match: a generous turn's worth for every turn. */
export function cardsNeeded(settings: ForeheadSettings) {
  const turns = settings.rounds * (settings.mode === 'teams' ? 2 : settings.players.length)
  return turns * (settings.seconds >= 90 ? 24 : 18)
}

/**
 * Draw `count` cards spread evenly over `packs`, skipping cards each pack's history has already
 * dealt. Returns the deck plus the new history for every pack.
 */
export function drawDeck(packs: DeckPack[], count: number, history: (packId: string) => string[],
  random: Random = Math.random): { deck: string[]; used: Record<string, string[]> } {
  const used: Record<string, string[]> = {}
  const cards: string[] = []
  const perPack = Math.ceil(count / Math.max(1, packs.length))
  for (const pack of packs) {
    const valid = new Set(pack.cards)
    const before = history(pack.id).filter(card => valid.has(card))
    const draw = drawManyFromBag(pack.cards, card => card, before, perPack, random)
    // drawManyFromBag's own `used` can drop cards drawn earlier in the same call, so rebuild it:
    // after a reset the new cycle starts with this deal, otherwise this deal joins the old history.
    used[pack.id] = [...new Set(draw.reset ? draw.items : [...before, ...draw.items])]
    cards.push(...draw.items)
  }
  // The same answer can sit in two packs; deal it once.
  return { deck: shuffle([...new Set(cards)], random), used }
}

/** Draw a match deck for the chosen packs and save each pack's history. */
export function buildDeck(settings: ForeheadSettings, adultContent: boolean, random: Random = Math.random): string[] {
  const packs = deckPacks(adultContent).filter(pack => settings.packs.includes(pack.id))
  const { deck, used } = drawDeck(packs, cardsNeeded(settings), id => readHistory(historyKey(id)), random)
  for (const [id, history] of Object.entries(used)) writeHistory(historyKey(id), history)
  return deck
}
