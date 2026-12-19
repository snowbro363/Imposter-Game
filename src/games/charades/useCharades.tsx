import { useReducer } from 'react'
import type { GameContext, GameController } from '../../app/types'
import type { CharadesVariant } from '../../content/prompts/charades'
import { loadPersisted, useSaveEffect } from '../../shared/hooks/usePersisted'
import { usePrefs } from '../../shared/prefs'
import { Charades } from './Charades'
import { charadesReducer, classicSettings, initialSettings, newMatch, settingsError, type CharadesSettings } from './logic'

const storageKeys = { reverse: 'charades.settings.v1', classic: 'classic-charades.settings.v1' }
const defaults = { reverse: initialSettings, classic: classicSettings }

function load(variant: CharadesVariant): CharadesSettings {
  return loadPersisted(storageKeys[variant], defaults[variant], saved => {
    if (typeof saved !== 'object' || saved === null) return undefined
    // Early Reverse Charades saves predate the variant field.
    const settings = { ...saved, variant } as CharadesSettings
    return settingsError(settings) ? undefined : settings
  })
}

export function useCharades(variant: CharadesVariant, { paused, home }: GameContext): GameController {
  const { muted } = usePrefs()
  const [match, send] = useReducer(charadesReducer, variant, v => newMatch(load(v)))
  useSaveEffect(storageKeys[variant], match.settings, !settingsError(match.settings))
  return {
    screen: <Charades game={match} send={send} muted={muted} exiting={paused} home={home}/>,
    screenKey: variant + '-' + match.phase,
    atSetup: match.phase === 'setup',
    finished: match.phase === 'results',
    privateView: match.phase === 'playing',
    toSetup: () => send({ type: 'setup' }),
  }
}
