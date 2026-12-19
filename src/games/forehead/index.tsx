import type { GameDefinition } from '../../app/types'
import { NooArt } from './Art'
import './forehead.css'

export const nooKnow: GameDefinition = {
  id: 'noo-know',
  name: 'Noo Know!',
  tagline: 'Phone on your forehead. Your barkada shouts clues. Tilt to score.',
  players: [3, 12],
  theme: 'forehead',
  card: 'noo',
  Art: NooArt,
  quitMessage: 'This match will end. Your players and settings will stay.',
  load: async () => {
    const [{ useNooKnow }, { NooKnowRules }] = await Promise.all([import('./useNooKnow'), import('./NooKnow')])
    return { useGame: useNooKnow, Rules: NooKnowRules }
  },
}
