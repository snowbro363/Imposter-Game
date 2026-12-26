import { beatSay } from '../games/beat-say'
import { characterDraft } from '../games/character-draft'
import { charades, reverseCharades } from '../games/charades'
import { foreheadGuess } from '../games/forehead'
import { higherLower } from '../games/higher-lower'
import { imposter } from '../games/imposter'
import { mindMeld } from '../games/mind-meld'
import { onTheScale } from '../games/on-the-scale'
import { mostLikely } from '../games/most-likely'
import { rareAnswer } from '../games/rare-answer'
import { werewolf } from '../games/werewolf'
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
  werewolf,
  foreheadGuess,
  wordBomb,
  beatSay,
  mindMeld,
  onTheScale,
  mostLikely,
  characterDraft,
  higherLower,
  rareAnswer,
]

export const gameIds = games.map(game => game.id)
