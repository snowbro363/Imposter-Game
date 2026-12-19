import type { GameDefinition } from '../../app/types'
import { Mascots } from '../../shared/ui/Background'
import './imposter.css'

export const imposter: GameDefinition = {
  id: 'imposter',
  name: 'Imposter',
  tagline: 'Give clues and vote out the imposter.',
  players: [3, 12],
  theme: 'imposter',
  card: 'bluff',
  Art: Mascots,
  quitMessage: 'Your settings and scores will stay. Any unfinished round will end.',
  load: async () => {
    const [{ useImposter }, { ImposterRules }] = await Promise.all([import('./useImposter'), import('./Rules')])
    return { useGame: useImposter, Rules: ImposterRules }
  },
}
