import type { GameContext, GameDefinition, GameModule } from '../../app/types'
import type { CharadesVariant } from '../../content/prompts/charades'
import { MimeArt, PerformersArt } from './Art'
import './charades.css'

const quitMessage = 'This match will end. Your team names and settings will stay.'

async function load(variant: CharadesVariant): Promise<GameModule> {
  const [{ useCharades }, { CharadesRules }] = await Promise.all([import('./useCharades'), import('./Charades')])
  return {
    useGame: (context: GameContext) => useCharades(variant, context),
    Rules: () => <CharadesRules variant={variant}/>,
  }
}

export const charades: GameDefinition = {
  id: 'charades',
  name: 'Charades',
  tagline: 'One player acts. Their teammates guess.',
  players: [4, 12],
  theme: 'charades classic',
  card: 'classic',
  Art: MimeArt,
  quitMessage,
  load: () => load('classic'),
}

export const reverseCharades: GameDefinition = {
  id: 'reverse-charades',
  name: 'Reverse Charades',
  tagline: 'The team acts together. One player guesses.',
  players: [6, 12],
  theme: 'charades reverse',
  card: 'act',
  Art: PerformersArt,
  quitMessage,
  load: () => load('reverse'),
}
