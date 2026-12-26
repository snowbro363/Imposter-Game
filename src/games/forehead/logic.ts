import { foreheadPacks } from '../../content/prompts/forehead'
import { defaultPacks } from '../../content/schema'
import { createTurnEngine, type Team, type TurnMatch, type TurnPhase, type TurnSettings } from '../../shared/engines/teamTurns'

export type { Team }

/** `teams`: two teams alternate and teammates give clues. `solo`: everyone takes a turn and scores alone. */
export type Mode = 'teams' | 'solo'
export type Mark = 'correct' | 'pass'

export interface ForeheadSettings extends TurnSettings {
  mode: Mode
  /** The free-for-all roster. Teams mode uses `teams`. */
  players: string[]
  packs: string[]
}

export const durations = [60, 90]
export const roundOptions = [1, 2, 3, 4, 5]
export const teamLimits = [2, 6] as const
export const soloLimits = [3, 12] as const

export const initialSettings: ForeheadSettings = {
  mode: 'teams',
  teams: [
    { name: 'Team Kalamansi', players: ['Player 1', 'Player 2'] },
    { name: 'Team Ube', players: ['Player 3', 'Player 4'] },
  ],
  players: ['Player 1', 'Player 2', 'Player 3', 'Player 4'],
  rounds: 2,
  seconds: 60,
  packs: defaultPacks(foreheadPacks),
}

const validName = (name: unknown) => typeof name === 'string' && !!name.trim() && name.length <= 24
const distinct = (names: string[]) => new Set(names.map(n => n.trim().toLowerCase())).size === names.length

/** Empty when the settings can start a match. `available` limits packs to those currently visible. */
export function settingsError(settings: ForeheadSettings, available?: readonly string[]): string {
  const { mode, teams, players, seconds, rounds, packs } = settings
  if (mode !== 'teams' && mode !== 'solo') return 'Choose teams or free-for-all.'
  if (mode === 'teams') {
    if (!Array.isArray(teams) || teams.length !== 2 || teams.some(t => !t || !validName(t.name)))
      return 'Give both teams a name.'
    if (teams[0].name.trim().toLowerCase() === teams[1].name.trim().toLowerCase())
      return 'Choose different team names.'
    for (const team of teams) {
      if (!Array.isArray(team.players) || team.players.length < teamLimits[0] || team.players.length > teamLimits[1])
        return 'Each team needs ' + teamLimits[0] + ' to ' + teamLimits[1] + ' players.'
      if (!team.players.every(validName) || !distinct(team.players))
        return 'Give each player on the same team a different name.'
    }
  } else {
    if (!Array.isArray(players) || players.length < soloLimits[0] || players.length > soloLimits[1])
      return 'Free-for-all needs ' + soloLimits[0] + ' to ' + soloLimits[1] + ' players.'
    if (!players.every(validName) || !distinct(players)) return 'Give each player a different name.'
  }
  if (!durations.includes(seconds) || !roundOptions.includes(rounds)) return 'Choose a turn length and round count.'
  if (!Array.isArray(packs) || !packs.some(id => typeof id === 'string' && (!available || available.includes(id))))
    return 'Choose at least one deck.'
  return ''
}

// Teams: the shared engine, unlimited passes and no fouls.
const teamEngine = createTurnEngine<ForeheadSettings>({
  validate: settings => settingsError(settings),
  points: { correct: 1, pass: 0, foul: 0 },
})

export type TeamMatch = TurnMatch<ForeheadSettings>

/** Free-for-all: the same turn flow, with the guesser rotating through the roster. */
export interface SoloMatch {
  phase: TurnPhase
  settings: ForeheadSettings
  deck: string[]
  cursor: number
  turn: number
  marks: Mark[]
  scores: number[]
}

export type Match = { mode: 'teams'; game: TeamMatch } | { mode: 'solo'; game: SoloMatch }

export type Action =
  | { type: 'configure'; settings: ForeheadSettings }
  | { type: 'start'; deck: string[] }
  | { type: 'mark'; mark: Mark }
  | { type: 'play' | 'undo' | 'end' | 'next' | 'setup' }

function newSolo(settings: ForeheadSettings): SoloMatch {
  return { phase: 'setup', settings, deck: [], cursor: 0, turn: 0, marks: [], scores: settings.players.map(() => 0) }
}

function soloTurn(game: SoloMatch) {
  const count = game.settings.players.length
  return {
    index: game.turn % count,
    round: Math.floor(game.turn / count) + 1,
    last: game.turn + 1 === game.settings.rounds * count,
  }
}

function soloReducer(game: SoloMatch, action: Action): SoloMatch {
  const { phase, settings, cursor, marks } = game
  switch (action.type) {
    case 'configure':
      return phase === 'setup' ? newSolo(action.settings) : game
    case 'start':
      if ((phase !== 'setup' && phase !== 'results') || settingsError(settings) || !action.deck.length) return game
      return { ...newSolo(settings), phase: 'ready', deck: action.deck }
    case 'play':
      return phase === 'ready' ? { ...game, phase: 'playing' } : game
    case 'mark':
      return phase === 'playing' ? { ...game, cursor: cursor + 1, marks: [...marks, action.mark] } : game
    case 'undo':
      return phase === 'playing' && marks.length ? { ...game, cursor: cursor - 1, marks: marks.slice(0, -1) } : game
    case 'end': {
      if (phase !== 'playing') return game
      const scores = [...game.scores]
      scores[soloTurn(game).index]! += marks.filter(m => m === 'correct').length
      // Retire the card that was showing when time ran out.
      return { ...game, phase: 'recap', cursor: cursor + 1, scores }
    }
    case 'next':
      if (phase !== 'recap') return game
      return soloTurn(game).last ? { ...game, phase: 'results' } : { ...game, phase: 'ready', turn: game.turn + 1, marks: [] }
    case 'setup':
      return newSolo(settings)
  }
}

export function newMatch(settings: ForeheadSettings): Match {
  return settings.mode === 'solo' ? { mode: 'solo', game: newSolo(settings) } : { mode: 'teams', game: teamEngine.newMatch(settings) }
}

export function foreheadReducer(match: Match, action: Action): Match {
  if (action.type === 'configure')
    return match.game.phase === 'setup' ? newMatch(action.settings) : match
  if (match.mode === 'teams') {
    const game = teamEngine.reducer(match.game, action)
    return game === match.game ? match : { mode: 'teams', game }
  }
  const game = soloReducer(match.game, action)
  return game === match.game ? match : { mode: 'solo', game }
}

export interface Standing {
  name: string
  score: number
  /** Ghost color. */
  ghost: number
}

export interface TurnCard {
  card: string
  mark: Mark
}

/** Everything the screens need, the same shape for both modes. */
export function view(match: Match) {
  const { game } = match
  const { settings, deck, cursor, phase } = game
  const marks = (game.marks as readonly string[]).filter((m): m is Mark => m === 'correct' || m === 'pass')
  let guesser: string, side: string, sideGhost: number, round: number, last: boolean
  let clueGivers: string[]
  let standings: Standing[]
  if (match.mode === 'teams') {
    const info = teamEngine.turnInfo(match.game)
    guesser = info.player
    side = info.team.name
    sideGhost = info.teamIndex + 1
    round = info.round
    last = info.last
    clueGivers = info.team.players.filter(p => p !== guesser)
    standings = settings.teams.map((team, i) => ({ name: team.name, score: match.game.scores[i]!, ghost: i + 1 }))
  } else {
    const info = soloTurn(match.game)
    guesser = settings.players[info.index]!
    side = guesser
    sideGhost = info.index
    round = info.round
    last = info.last
    clueGivers = settings.players.filter((_, i) => i !== info.index)
    standings = settings.players.map((name, i) => ({ name, score: match.game.scores[i] ?? 0, ghost: i }))
  }
  // During the recap the cursor has moved one past the card that was showing at time-up.
  const start = cursor - marks.length - (phase === 'recap' ? 1 : 0)
  const cards: TurnCard[] = deck.length ? marks.map((mark, i) => ({ card: deck[(start + i) % deck.length]!, mark })) : []
  const correct = marks.filter(m => m === 'correct').length
  return {
    phase, settings, mode: match.mode, guesser, side, sideGhost, round, last, clueGivers, standings, cards,
    correct, passes: marks.length - correct,
    card: deck.length ? deck[cursor % deck.length] : undefined,
    rounds: settings.rounds,
  }
}

export type View = ReturnType<typeof view>

/** Standings from best to worst, with the names sharing the top score. */
export function ranking(standings: Standing[]) {
  const sorted = [...standings].sort((a, b) => b.score - a.score)
  const top = sorted[0]?.score ?? 0
  return { sorted, winners: sorted.filter(s => s.score === top) }
}
