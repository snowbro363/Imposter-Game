import { promptPacks, type CharadesVariant } from '../../content/prompts/charades'
import { defaultPacks, type PromptPack } from '../../content/schema'
import { createTurnEngine, type Mark, type Team, type TurnAction, type TurnMatch, type TurnSettings } from '../../shared/engines/teamTurns'
import type { Random } from '../../shared/lib/rng'
import { shuffle } from '../../shared/lib/shuffle'

export type { Team }

export interface CharadesSettings extends TurnSettings {
  variant: CharadesVariant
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
  packs: defaultPacks(promptPacks.reverse),
}
export const classicSettings: CharadesSettings = {
  ...initialSettings,
  variant: 'classic',
  teams: [
    { name: 'Team Mint', players: ['Player 1', 'Player 2'] },
    { name: 'Team Berry', players: ['Player 3', 'Player 4'] },
  ],
  rounds: 2,
  packs: defaultPacks(promptPacks.classic),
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

/** Packs a player can pick, with 18+ packs only when the gate is on. */
export function visiblePacks(variant: CharadesVariant, adult: boolean): PromptPack[] {
  return promptPacks[variant].filter(p => adult || p.audience !== 'adult')
}

/** The selected packs that can actually be played right now. */
export function activePacks(settings: CharadesSettings, adult: boolean): PromptPack[] {
  return visiblePacks(settings.variant, adult).filter(p => settings.packs.includes(p.id))
}

export function makeDeck(settings: CharadesSettings, adult: boolean, random: Random = Math.random) {
  return shuffle(activePacks(settings, adult).flatMap(p => p.prompts), random)
}

const engine = createTurnEngine<CharadesSettings>({ validate: settingsError, passLimit: () => 1 })

export type { Mark }
export type Match = TurnMatch<CharadesSettings>
export type MatchAction = TurnAction<CharadesSettings>
export const newMatch = engine.newMatch
export const turnInfo = engine.turnInfo
export const charadesReducer = engine.reducer
