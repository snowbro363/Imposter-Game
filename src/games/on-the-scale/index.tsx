import type { GameDefinition } from '../../app/types'
import { SaktoArt } from './Art'
import './on-the-scale.css'

export const sakto: GameDefinition = {
  id: 'sakto',
  name: 'Sakto!',
  tagline: 'One clue, one needle. Find the hidden spot on the scale.',
  players: [2, 16],
  theme: 'sakto',
  card: 'needle',
  Art: SaktoArt,
  quitMessage: 'This match will end. Your players and settings will stay.',
  load: async () => {
    const [{ useSakto }, { SaktoRules }] = await Promise.all([import('./useSakto'), import('./Rules')])
    return { useGame: useSakto, Rules: SaktoRules }
  },
}
