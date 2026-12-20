import type { GameDefinition } from '../../app/types'
import { ForeheadArt } from './Art'
import './forehead.css'

export const foreheadGuess: GameDefinition = {
  id: 'forehead-guess',
  name: 'Forehead Guess',
  tagline: 'Phone on your forehead. Your barkada shouts clues. Tilt to score.',
  players: [3, 12],
  theme: 'forehead',
  card: 'forehead-card',
  Art: ForeheadArt,
  quitMessage: 'This match will end. Your players and settings will stay.',
  load: async () => {
    const [{ useForeheadGuess }, { ForeheadGuessRules }] = await Promise.all([import('./useForeheadGuess'), import('./ForeheadGuess')])
    return { useGame: useForeheadGuess, Rules: ForeheadGuessRules }
  },
}
