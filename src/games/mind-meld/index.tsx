import type { GameDefinition } from '../../app/types'
import { MeldArt } from './Art'
import './mind-meld.css'

export const mindMeld: GameDefinition = {
  id: 'mind-meld',
  name: 'Mind Meld',
  tagline: 'Say a word at the same time, then keep linking until your brains match.',
  players: [2, 12],
  theme: 'mind-meld',
  card: 'meld',
  Art: MeldArt,
  quitMessage: 'This match will end. Your players and settings will stay.',
  load: async () => {
    const [{ useMindMeld }, { MindMeldRules }] = await Promise.all([import('./useMindMeld'), import('./Rules')])
    return { useGame: useMindMeld, Rules: MindMeldRules }
  },
}
