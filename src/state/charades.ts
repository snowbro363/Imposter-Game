import { promptPacks, type CharadesVariant } from '../data/charades'
import { shuffle } from '../utils/shuffle'

export interface Team {
  name: string
  players: string[]
}

export interface CharadesSettings {
  variant: CharadesVariant
  teams: [Team, Team]
  seconds: number
  rounds: number
  packs: string[]
}

export const durations = [30, 60, 90]
export const roundOptions = [1, 2, 3, 4, 5, 6]
export const minPlayers = { classic: 2, reverse: 3 }
export const initialSettings: CharadesSettings = {
  variant: 'reverse',
  teams: [
    { name: 'Team Mint', players: ['Player 1', 'Player 2', 'Player 3'] },
    { name: 'Team Berry', players: ['Player 4', 'Player 5', 'Player 6'] },
  ],
  rounds: 3,
  seconds: 60,
  packs: promptPacks.reverse.map(pack => pack.id),
}
export const classicSettings: CharadesSettings = {
  ...initialSettings,
  variant: 'classic',
  teams: [
    { name: 'Team Mint', players: ['Player 1', 'Player 2'] },
    { name: 'Team Berry', players: ['Player 3', 'Player 4'] },
  ],
  rounds: 2,
  packs: promptPacks.classic.map(pack => pack.id),
}

const validName = (name: string) => typeof name === 'string' && name.trim() && name.length <= 24
export function settingsError(settings: CharadesSettings) {
  const { teams, seconds, rounds, packs: ids, variant } = settings
  const minimum = minPlayers[variant]
  const packs = promptPacks[variant]
  if (!Array.isArray(teams) || teams.length !== 2 || teams.some(t => !t || !validName(t.name)))
    return 'Give both teams a name.'
  if (teams[0].name.trim().toLowerCase() === teams[1].name.trim().toLowerCase())
    return 'Choose different team names.'
  for (const team of teams) {
    if (!Array.isArray(team.players) || team.players.length < minimum || team.players.length > 6)
      return 'Each team needs ' + minimum + ' to 6 players.'
    if (!team.players.every(validName) ||
        new Set(team.players.map(p => p.trim().toLowerCase())).size !== team.players.length)
      return 'Give each player on the same team a different name.'
  }
  if (!durations.includes(seconds) || !roundOptions.includes(rounds)) return 'Choose a turn length and round count.'
  if (!Array.isArray(ids) || !ids.length || ids.some(id => !packs.some(p => p.id === id)))
    return 'Choose at least one prompt pack.'
  return ''
}

export function makeDeck(settings: CharadesSettings) {
  const packs = promptPacks[settings.variant]
  return shuffle(packs.filter(p => settings.packs.includes(p.id)).flatMap(p => p.prompts))
}

export type Mark = 'correct' | 'pass' | 'foul'
export type Match = {
  phase: 'setup' | 'ready' | 'playing' | 'recap' | 'results'
  settings: CharadesSettings
  deck: string[]
  cursor: number
  turn: number
  marks: Mark[]
  scores: [number, number]
}

export type MatchAction =
  | { type: 'configure'; settings: CharadesSettings }
  | { type: 'start'; deck: string[] }
  | { type: 'mark'; mark: Mark }
  | { type: 'play' | 'undo' | 'end' | 'next' | 'setup' }

export function newMatch(settings: CharadesSettings): Match {
  return { phase: 'setup', settings, deck: [], cursor: 0, turn: 0, marks: [], scores: [0, 0] }
}

export function turnInfo(game: Match) {
  const teamIndex = game.turn % 2 === 0 ? 0 : 1
  const round = Math.floor(game.turn / 2)
  const team = game.settings.teams[teamIndex]
  const player = team.players[round % team.players.length]!
  const correct = game.marks.filter(mark => mark === 'correct').length
  const fouls = game.marks.filter(mark => mark === 'foul').length
  return { teamIndex, team, player, round: round + 1, correct, fouls, points: correct - fouls,
    last: game.turn + 1 === game.settings.rounds * 2 } as const
}

export function charadesReducer(game: Match, action: MatchAction): Match {
  const { phase, settings, cursor, marks } = game
  switch (action.type) {
    case 'configure':
      return phase === 'setup' ? newMatch(action.settings) : game
    case 'start':
      if ((phase !== 'setup' && phase !== 'results') || settingsError(settings) || !action.deck.length) return game
      return { ...newMatch(settings), phase: 'ready', deck: action.deck }
    case 'play':
      return phase === 'ready' ? { ...game, phase: 'playing' } : game
    case 'mark':
      if (phase !== 'playing' || (action.mark === 'pass' && marks.includes('pass'))) return game
      return { ...game, cursor: cursor + 1, marks: [...marks, action.mark] }
    case 'undo':
      if (phase !== 'playing' || !marks.length) return game
      return { ...game, cursor: cursor - 1, marks: marks.slice(0, -1) }
    case 'end': {
      if (phase !== 'playing') return game
      const { teamIndex, points } = turnInfo(game)
      const scores: [number, number] = [...game.scores]
      scores[teamIndex] += points
      // Retire the unfinished prompt too, since the other team has seen it.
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
