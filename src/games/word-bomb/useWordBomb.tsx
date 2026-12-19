import { useReducer } from 'react'
import type { GameContext, GameController } from '../../app/types'
import { promptPacks } from '../../content/prompts/word-bomb'
import { loadPersisted, useSaveEffect } from '../../shared/hooks/usePersisted'
import { initialSettings, newMatch, reducer, settingsError, type Mode, type Settings } from './logic'
import { WordBomb } from './WordBomb'

export const storageKey = 'word-bomb.settings.v1'

/** Read the last setup, dropping packs that no longer exist. */
export function loadSettings(): Settings {
  return loadPersisted(storageKey, initialSettings, saved => {
    if (typeof saved !== 'object' || saved === null) return undefined
    const value = { ...initialSettings, ...saved } as Settings
    if (typeof value.packs !== 'object' || value.packs === null) return undefined
    const packs = {} as Record<Mode, string[]>
    for (const mode of ['bomb', 'quick'] as const) {
      const ids = value.packs[mode]
      packs[mode] = Array.isArray(ids) ? ids.filter(id => promptPacks[mode].some(p => p.id === id)) : initialSettings.packs[mode]
    }
    const settings = { ...value, packs }
    return settingsError(settings) ? undefined : settings
  })
}

export function useWordBomb({ paused, home }: GameContext): GameController {
  const [match, send] = useReducer(reducer, undefined, () => newMatch(loadSettings()))
  useSaveEffect(storageKey, match.settings, !settingsError(match.settings))
  const { phase } = match
  const step = phase === 'turn' || phase === 'answer' ? match.turns : match.round
  return {
    screen: <WordBomb match={match} send={send} paused={paused} home={home}/>,
    // Passing the bomb keeps one screen, so the fuse clock is not remounted.
    screenKey: 'word-bomb-' + phase + '-' + step,
    atSetup: phase === 'setup',
    finished: phase === 'results',
    privateView: false,
    toSetup: () => send({ type: 'setup' }),
  }
}
