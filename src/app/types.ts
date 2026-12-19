import type { ComponentType, ReactNode } from 'react'

/** What the shell hands to the active game. Read sound and 18+ preferences with `usePrefs()`. */
export interface GameContext {
  /** True while a shell dialog covers the game: pause timers and hide secrets. */
  paused: boolean
  /** Leave to the game chooser. */
  home: () => void
}

/** What a game reports back to the shell on every render. */
export interface GameController {
  screen: ReactNode
  /** Changes whenever the screen should animate to a new view. */
  screenKey: string
  /** On the setup screen: the header shows "How to play" instead of "Exit game". */
  atSetup: boolean
  /** On the final results screen: leaving needs no confirmation. */
  finished: boolean
  /** A private screen (secret word, vote, prompt) is showing: exit with no fade so nothing lingers. */
  privateView: boolean
  /** End the current match and return to this game's setup. */
  toSetup: () => void
}

export interface GameDefinition {
  /** Stable URL id, e.g. `imposter` → `#/imposter`. */
  id: string
  name: string
  /** One-line pitch on the chooser card. */
  tagline: string
  players: [min: number, max: number]
  /** Class on <main> while the game is open, for theming. */
  theme: string
  /** Class on the chooser card. */
  card: string
  /** Chooser art. Loaded with the chooser, so keep it light: no game logic or content imports. */
  Art: ComponentType
  /** Shown when leaving a match in progress. */
  quitMessage: string
  /**
   * The game's code and content, loaded the first time the game opens so the chooser stays small.
   * Use a dynamic import, e.g. `load: async () => { const m = await import('./module'); … }`.
   */
  load: () => Promise<GameModule>
}

/** The lazily loaded part of a game. */
export interface GameModule {
  Rules: ComponentType
  /** A React hook: called once per render while this game is open. */
  useGame: (context: GameContext) => GameController
}
