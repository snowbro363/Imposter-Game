import type { GameDefinition } from '../../app/types'
import { OnTheScaleArt } from './Art'
import './on-the-scale.css'

export const onTheScale: GameDefinition = {
  id: 'on-the-scale',
  name: 'On the Scale',
  tagline: 'One clue, one needle. Find the hidden spot on the scale.',
  players: [2, 16],
  theme: 'on-the-scale',
  card: 'needle',
  Art: OnTheScaleArt,
  quitMessage: 'This match will end. Your players and settings will stay.',
  load: async () => {
    const [{ useOnTheScale }, { OnTheScaleRules }] = await Promise.all([import('./useOnTheScale'), import('./Rules')])
    return { useGame: useOnTheScale, Rules: OnTheScaleRules }
  },
}
