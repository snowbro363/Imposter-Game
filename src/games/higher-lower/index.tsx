import type { GameDefinition } from '../../app/types'
import { HigherLowerArt } from './Art'
import './higher-lower.css'

export const higherLower: GameDefinition = {
  id: 'higher-lower',
  name: 'Higher or Lower',
  tagline: 'Which one has the bigger number? Guess right and keep going.',
  players: [1, 12],
  theme: 'higher-lower',
  card: 'updown',
  Art: HigherLowerArt,
  quitMessage: 'This match will end. Your players and settings will stay.',
  load: async () => {
    const [{ useHigherLower }, { HigherLowerRules }] = await Promise.all([import('./useHigherLower'), import('./Rules')])
    return { useGame: useHigherLower, Rules: HigherLowerRules }
  },
}
