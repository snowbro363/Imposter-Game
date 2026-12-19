import type { GameDefinition } from '../../app/types'
import { BombArt } from './Art'
import { WordBombRules } from './Rules'
import { useWordBomb } from './useWordBomb'
import './word-bomb.css'

export const wordBomb: GameDefinition = {
  id: 'pasabog',
  name: 'Pasabog',
  tagline: 'Say an answer and pass the phone before it blows.',
  players: [3, 12],
  theme: 'word-bomb',
  card: 'fuse',
  Art: BombArt,
  Rules: WordBombRules,
  quitMessage: 'This match will end. Your players and settings will stay.',
  useGame: useWordBomb,
}
