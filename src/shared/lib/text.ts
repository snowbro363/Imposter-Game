import type { Entry } from '../../content/schema'

export function levenshtein(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diagonal = i - 1
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const above = row[j]!
      row[j] = Math.min(above + 1, row[j - 1]! + 1, diagonal + Number(a[i - 1] !== b[j - 1]))
      diagonal = above
    }
  }
  return row[b.length]!
}

/**
 * Fold text for answer checks: strip accents, lowercase, drop punctuation, drop a leading
 * "the", "a" or "an" and collapse spaces. "The Lion King" → "lion king", "Pokémon" → "pokemon".
 */
export function normalize(text: string): string {
  const folded = text.normalize('NFD').replace(/\p{Mark}/gu, '').toLowerCase()
    .replace(/[^\p{Letter}\p{Number}\s]/gu, '').replace(/\s+/g, ' ').trim()
  const bare = folded.replace(/^(?:the|a|an) /, '')
  return bare || folded
}

/** Typos allowed for an answer of this normalized length: none for short words, so Key ≠ Ken. */
export function typoAllowance(length: number): number {
  return length <= 4 ? 0 : length <= 8 ? 1 : 2
}

function close(guess: string, answer: string): boolean {
  const target = normalize(answer)
  if (!target) return guess === answer.trim().toLowerCase()
  const allowed = typoAllowance(target.length)
  // Also compare without spaces, so "spiderman" matches "Spider-Man" and "spider man".
  const distance = Math.min(levenshtein(guess, target), levenshtein(guess.replace(/ /g, ''), target.replace(/ /g, '')))
  return distance <= allowed
}

/** True when `guess` names the entry's word or one of its aliases, allowing small typos. */
export function matches(guess: string, entry: Pick<Entry, 'word' | 'aliases'>): boolean {
  const value = normalize(guess)
  return value.length > 0 && [entry.word, ...entry.aliases ?? []].some(answer => close(value, answer))
}
