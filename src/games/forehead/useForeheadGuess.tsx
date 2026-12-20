import { useReducer } from 'react'
import type { GameContext, GameController } from '../../app/types'
import { loadPersisted, useSaveEffect } from '../../shared/hooks/usePersisted'
import { usePrefs } from '../../shared/prefs'
import { foreheadReducer, initialSettings, newMatch, settingsError, type ForeheadSettings } from './logic'
import { ForeheadGuess } from './ForeheadGuess'

const storageKey = 'forehead.settings.v1'

function load(): ForeheadSettings {
  return loadPersisted(storageKey, initialSettings, saved => {
    if (typeof saved !== 'object' || saved === null) return undefined
    const settings = { ...initialSettings, ...saved } as ForeheadSettings
    return settingsError(settings) ? undefined : settings
  })
}

export function useForeheadGuess({ paused, home }: GameContext): GameController {
  const { muted } = usePrefs()
  const [match, send] = useReducer(foreheadReducer, undefined, () => newMatch(load()))
  const { phase, settings } = match.game
  useSaveEffect(storageKey, settings, !settingsError(settings))
  return {
    screen: <ForeheadGuess match={match} send={send} muted={muted} exiting={paused} home={home}/>,
    screenKey: 'forehead-' + phase,
    atSetup: phase === 'setup',
    finished: phase === 'results',
    privateView: phase === 'playing',
    toSetup: () => send({ type: 'setup' }),
  }
}
