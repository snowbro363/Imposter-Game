import type { GameDefinition } from '../../app/types'
import { TuroArt } from './Art'
import './most-likely.css'

export const turoTuro: GameDefinition = {
  id: 'turo-turo',
  name: 'Turo-Turo',
  tagline: 'Most Likely To: read the card, then point at the friend who fits.',
  players: [3, 12],
  theme: 'most-likely',
  card: 'pointing',
  Art: TuroArt,
  quitMessage: 'This match and its awards will end. Your players and settings will stay.',
  load: async () => {
    const [{ useMostLikely }, { MostLikelyRules }] = await Promise.all([import('./useMostLikely'), import('./Rules')])
    return { useGame: useMostLikely, Rules: MostLikelyRules }
  },
}
