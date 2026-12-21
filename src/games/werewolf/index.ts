import type { GameDefinition } from '../../app/types'
import { WerewolfArt } from './Art'
import './werewolf.css'

export const werewolf: GameDefinition = {
  id: 'werewolf',
  name: 'Werewolf',
  tagline: 'Hunt by night. Unmask the wolves by day.',
  players: [6, 17],
  theme: 'werewolf',
  card: 'werewolf',
  Art: WerewolfArt,
  quitMessage: 'This game will end. Names and setup will stay. The deal and night choices will be cleared.',
  load: async () => {
    const { useWerewolf, WerewolfRules } = await import('./useWerewolf')
    return { useGame: useWerewolf, Rules: WerewolfRules }
  },
}
