import type { GameDefinition } from '../../app/types'
import { BombArt } from './Art'
import './word-bomb.css'

export const wordBomb: GameDefinition = {
  id: 'word-bomb',
  name: 'Word Bomb',
  tagline: 'Say an answer and pass the phone before it blows.',
  players: [3, 12],
  theme: 'word-bomb',
  card: 'fuse',
  Art: BombArt,
  quitMessage: 'This match will end. Your players and settings will stay.',
  load: async () => {
    const [{ useWordBomb }, { WordBombRules }] = await Promise.all([import('./useWordBomb'), import('./Rules')])
    return { useGame: useWordBomb, Rules: WordBombRules }
  },
}
