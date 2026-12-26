import type { GameDefinition } from '../../app/types'
import { RareAnswerArt } from './Art'
import './rare-answer.css'

export const rareAnswer: GameDefinition = {
  id: 'rare-answer',
  name: 'Rare Answer',
  tagline: 'Same question for everyone. Give the answer nobody else thinks of.',
  players: [2, 10],
  theme: 'rare-answer',
  card: 'deep',
  Art: RareAnswerArt,
  quitMessage: 'This match and its scores will end. Your players and settings will stay.',
  load: async () => {
    const [{ useRareAnswer }, { RareAnswerRules }] = await Promise.all([import('./useRareAnswer'), import('./Rules')])
    return { useGame: useRareAnswer, Rules: RareAnswerRules }
  },
}
