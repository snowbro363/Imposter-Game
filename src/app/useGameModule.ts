import { useEffect, useState } from 'react'
import type { GameDefinition, GameModule } from './types'

const loaded = new Map<string, GameModule>()
const pending = new Map<string, Promise<GameModule>>()

/** Load a game's code once and share it. Resolves immediately on later visits. */
export function loadGame(game: GameDefinition): Promise<GameModule> {
  const ready = loaded.get(game.id)
  if (ready) return Promise.resolve(ready)
  let promise = pending.get(game.id)
  if (!promise) {
    promise = game.load().then(module => {
      loaded.set(game.id, module)
      return module
    }, error => {
      // Let a later visit retry, e.g. after the connection comes back.
      pending.delete(game.id)
      throw error
    })
    pending.set(game.id, promise)
  }
  return promise
}

export type ModuleState = { module: GameModule } | { error: true } | undefined

/** The open game's module: undefined while loading, or an error flag if the download failed. */
export function useGameModule(game: GameDefinition | undefined): ModuleState {
  const [state, setState] = useState<{ id: string; value: ModuleState }>()
  const cached = game && loaded.get(game.id)
  useEffect(() => {
    if (!game || loaded.has(game.id)) return
    let live = true
    loadGame(game).then(
      () => live && setState({ id: game.id, value: { module: loaded.get(game.id)! } }),
      () => live && setState({ id: game.id, value: { error: true } }))
    return () => { live = false }
  }, [game])
  if (cached) return { module: cached }
  return game && state?.id === game.id ? state.value : undefined
}
