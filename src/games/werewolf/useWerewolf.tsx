import { useReducer } from 'react'
import type { GameContext, GameController } from '../../app/types'
import { loadPersisted, useSaveEffect } from '../../shared/hooks/usePersisted'
import { usePrefs } from '../../shared/prefs'
import { classic, defaultVillage, newVillage, villageError, wolfReducer, type Village } from './logic'
import { Werewolf } from './Werewolf'
export { WerewolfRules } from './Werewolf'

const storageKey = 'werewolf.village.v1'

function loadVillage() {
  return loadPersisted(storageKey, defaultVillage, saved => {
    if (!saved || typeof saved !== 'object') return undefined
    const value = saved as Village
    const village = { moderator: value.moderator, names: value.names, playingHost: value.playingHost === true,
      wolves: value.wolves ?? null, enabled: value.enabled ?? classic }
    return villageError(village) ? undefined : village
  })
}

export function useWerewolf({ paused }: GameContext): GameController {
  const { muted } = usePrefs()
  const [game, send] = useReducer(wolfReducer, undefined, () => newVillage(loadVillage()))
  useSaveEffect(storageKey, game.village, !villageError(game.village))
  return {
    screen: <Werewolf game={game} send={send} muted={muted} exiting={paused}/>,
    screenKey: 'wolf-' + game.phase + '-' + game.seat,
    atSetup: game.phase === 'setup',
    finished: game.phase === 'results',
    privateView: true,
    toSetup: () => send({ type: 'setup' }),
  }
}
