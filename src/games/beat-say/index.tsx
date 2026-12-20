import type { GameDefinition } from '../../app/types'
import { BeatArt } from './Art'
import './sakto-beat.css'

export const saktoBeat: GameDefinition = {
  id: 'sakto-beat',
  name: 'Sakto Beat',
  tagline: 'Say each picture right on the beat. Sakto or sablay?',
  players: [1, 12],
  theme: 'sakto-beat',
  card: 'beat',
  Art: BeatArt,
  quitMessage: 'This match will end. Your players and settings will stay.',
  load: async () => {
    const [{ useSaktoBeat }, { SaktoBeatRules }] = await Promise.all([import('./useSaktoBeat'), import('./Rules')])
    return { useGame: useSaktoBeat, Rules: SaktoBeatRules }
  },
}
