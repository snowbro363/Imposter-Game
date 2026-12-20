import type { GameDefinition } from '../../app/types'
import { MostLikelyArt } from './Art'
import './most-likely.css'

export const mostLikely: GameDefinition = {
  id: 'most-likely',
  name: 'Most Likely To',
  tagline: 'Read the card, then point at the friend who fits.',
  players: [3, 12],
  theme: 'most-likely',
  card: 'pointing',
  Art: MostLikelyArt,
  quitMessage: 'This match and its awards will end. Your players and settings will stay.',
  load: async () => {
    const [{ useMostLikely }, { MostLikelyRules }] = await Promise.all([import('./useMostLikely'), import('./Rules')])
    return { useGame: useMostLikely, Rules: MostLikelyRules }
  },
}
