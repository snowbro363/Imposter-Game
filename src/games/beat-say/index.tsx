import type { GameDefinition } from '../../app/types'
import { BeatArt } from './Art'
import './beat-say.css'

export const beatSay: GameDefinition = {
  id: 'beat-say',
  name: 'Beat Say',
  tagline: 'Say each picture right on the beat.',
  players: [1, 12],
  theme: 'beat-say',
  card: 'beat',
  Art: BeatArt,
  quitMessage: 'This match will end. Your players and settings will stay.',
  load: async () => {
    const [{ useBeatSay }, { BeatSayRules }] = await Promise.all([import('./useBeatSay'), import('./Rules')])
    return { useGame: useBeatSay, Rules: BeatSayRules }
  },
}
