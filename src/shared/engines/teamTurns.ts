/**
 * Two-team timed-turn engine shared by Charades, Reverse Charades and other "one player performs,
 * the team scores" games. Teams alternate turns; within a team the performer rotates each round.
 * The deck is drawn before `start` so the reducer stays pure and replayable.
 */

export interface Team {
  name: string
  players: string[]
}

export interface TurnSettings {
  teams: [Team, Team]
  rounds: number
  seconds: number
}

export type Mark = 'correct' | 'pass' | 'foul'
export type TurnPhase = 'setup' | 'ready' | 'playing' | 'recap' | 'results'

export interface TurnMatch<S extends TurnSettings, Card = string> {
  phase: TurnPhase
  settings: S
  deck: Card[]
  cursor: number
  turn: number
  marks: Mark[]
  scores: [number, number]
}

export type TurnAction<S extends TurnSettings, Card = string> =
  | { type: 'configure'; settings: S }
  | { type: 'start'; deck: Card[] }
  | { type: 'mark'; mark: Mark }
  | { type: 'play' | 'undo' | 'end' | 'next' | 'setup' }

export interface TurnRules<S extends TurnSettings> {
  /** Empty string when the settings can start a match. */
  validate: (settings: S) => string
  /** Passes allowed per turn. Defaults to unlimited. */
  passLimit?: (settings: S) => number
  /** Points for each mark. Defaults to correct +1, foul −1, pass 0. */
  points?: Record<Mark, number>
}

const defaultPoints: Record<Mark, number> = { correct: 1, pass: 0, foul: -1 }

export function createTurnEngine<S extends TurnSettings, Card = string>(rules: TurnRules<S>) {
  const points = rules.points ?? defaultPoints

  function newMatch(settings: S): TurnMatch<S, Card> {
    return { phase: 'setup', settings, deck: [], cursor: 0, turn: 0, marks: [], scores: [0, 0] }
  }

  function turnInfo(game: TurnMatch<S, Card>) {
    const teamIndex = game.turn % 2 === 0 ? 0 : 1
    const round = Math.floor(game.turn / 2)
    const team = game.settings.teams[teamIndex]
    const player = team.players[round % team.players.length]!
    const count = (mark: Mark) => game.marks.filter(m => m === mark).length
    const correct = count('correct')
    const fouls = count('foul')
    const passes = count('pass')
    const total = game.marks.reduce((sum, mark) => sum + points[mark], 0)
    return { teamIndex, team, player, round: round + 1, correct, fouls, passes, points: total,
      card: game.deck.length ? game.deck[game.cursor % game.deck.length] : undefined,
      last: game.turn + 1 === game.settings.rounds * 2 } as const
  }

  function reducer(game: TurnMatch<S, Card>, action: TurnAction<S, Card>): TurnMatch<S, Card> {
    const { phase, settings, cursor, marks } = game
    switch (action.type) {
      case 'configure':
        return phase === 'setup' ? newMatch(action.settings) : game
      case 'start':
        if ((phase !== 'setup' && phase !== 'results') || rules.validate(settings) || !action.deck.length) return game
        return { ...newMatch(settings), phase: 'ready', deck: action.deck }
      case 'play':
        return phase === 'ready' ? { ...game, phase: 'playing' } : game
      case 'mark': {
        if (phase !== 'playing') return game
        const limit = rules.passLimit?.(settings) ?? Infinity
        if (action.mark === 'pass' && marks.filter(m => m === 'pass').length >= limit) return game
        return { ...game, cursor: cursor + 1, marks: [...marks, action.mark] }
      }
      case 'undo':
        if (phase !== 'playing' || !marks.length) return game
        return { ...game, cursor: cursor - 1, marks: marks.slice(0, -1) }
      case 'end': {
        if (phase !== 'playing') return game
        const info = turnInfo(game)
        const scores: [number, number] = [...game.scores]
        scores[info.teamIndex] += info.points
        // Retire the unfinished card too, since the other team has seen it.
        return { ...game, phase: 'recap', cursor: cursor + 1, scores }
      }
      case 'next':
        if (phase !== 'recap') return game
        return turnInfo(game).last ? { ...game, phase: 'results' }
          : { ...game, phase: 'ready', turn: game.turn + 1, marks: [] }
      case 'setup':
        return newMatch(settings)
    }
  }

  return { newMatch, turnInfo, reducer }
}
