const validName = (name: unknown) => typeof name === 'string' && name.trim() !== '' && name.length <= 24

/** What is wrong with a player list, or ''. */
export function playersError(players: unknown, min: number, max: number): string {
  if (!Array.isArray(players) || players.length < min || players.length > max) return `Add ${min} to ${max} players.`
  if (!players.every(validName)) return 'Give every player a name.'
  if (new Set(players.map((p: string) => p.trim().toLowerCase())).size !== players.length) return 'Give each player a different name.'
  return ''
}

/** "Ana", "Ana and Ben", "Ana, Ben and Cris". */
export const joinNames = (names: readonly string[]) =>
  names.length < 3 ? names.join(' and ') : names.slice(0, -1).join(', ') + ' and ' + names.at(-1)
