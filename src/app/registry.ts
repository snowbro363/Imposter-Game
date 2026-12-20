import { saktoBeat } from '../games/beat-say'
import { charades, reverseCharades } from '../games/charades'
import { nooKnow } from '../games/forehead'
import { imposter } from '../games/imposter'
import { mindMeld } from '../games/mind-meld'
import { sakto } from '../games/on-the-scale'
import { turoTuro } from '../games/most-likely'
import { wordBomb } from '../games/word-bomb'
import type { GameDefinition } from './types'

/**
 * Every game on the chooser, in display order. To add a game, build it under src/games/<id>/ with
 * an index exporting a GameDefinition, then add one line here.
 */
export const games: GameDefinition[] = [
  imposter,
  charades,
  reverseCharades,
  nooKnow,
  wordBomb,
  saktoBeat,
  mindMeld,
  sakto,
  turoTuro,
]

export const gameIds = games.map(game => game.id)
