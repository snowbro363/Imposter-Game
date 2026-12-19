import type { GameContext, GameDefinition } from '../../app/types'
import { MimeArt, PerformersArt } from './Art'
import { CharadesRules } from './Charades'
import { useCharades } from './useCharades'
import './charades.css'

const quitMessage = 'This match will end. Your team names and settings will stay.'

export const charades: GameDefinition = {
  id: 'charades',
  name: 'Charades',
  tagline: 'One player acts. Their teammates guess.',
  players: [4, 12],
  theme: 'charades classic',
  card: 'classic',
  Art: MimeArt,
  Rules: () => <CharadesRules variant="classic"/>,
  quitMessage,
  useGame: (context: GameContext) => useCharades('classic', context),
}

export const reverseCharades: GameDefinition = {
  id: 'reverse-charades',
  name: 'Reverse Charades',
  tagline: 'The team acts together. One player guesses.',
  players: [6, 12],
  theme: 'charades reverse',
  card: 'act',
  Art: PerformersArt,
  Rules: () => <CharadesRules variant="reverse"/>,
  quitMessage,
  useGame: (context: GameContext) => useCharades('reverse', context),
}
