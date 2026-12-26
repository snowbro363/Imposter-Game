import { useEffect, useReducer } from 'react'
import type { GameContext, GameController } from '../../app/types'
import { loadPersisted, useSaveEffect } from '../../shared/hooks/usePersisted'
import { shuffle } from '../../shared/lib/shuffle'
import { CharacterDraft } from './CharacterDraft'
import { initialSettings, newMatch, reducer, settingsError, slotsOf, universeOf, type Settings } from './logic'
import { warmPortraits } from './portraits'

export const storageKey = 'character-draft.settings.v1'

export function loadSettings(): Settings {
  return loadPersisted(storageKey, initialSettings, saved => {
    if (typeof saved !== 'object' || saved === null) return undefined
    const settings = { ...initialSettings, ...saved } as Settings
    return settingsError(settings) ? undefined : settings
  })
}

export function useCharacterDraft({ paused, home }: GameContext): GameController {
  const [match, send] = useReducer(reducer, undefined, () => newMatch(loadSettings()))
  const { phase, settings, turn } = match
  useSaveEffect(storageKey, settings, !settingsError(settings))
  const universe = universeOf(settings)
  useEffect(() => warmPortraits(universe, shuffle(universe.characters)), [universe])
  // Rolling and placing share one screen, and a blind ranking keeps its screen for all five rolls.
  const step = settings.mode === 'ranking' ? Math.floor(turn / slotsOf('ranking').length) : turn
  return {
    screen: <CharacterDraft match={match} send={send} paused={paused} home={home}/>,
    screenKey: 'character-draft-' + (phase === 'place' ? 'roll' : phase) + '-' + step,
    atSetup: phase === 'setup',
    finished: phase === 'results',
    privateView: false,
    toSetup: () => send({ type: 'setup' }),
  }
}
