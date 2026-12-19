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

export function matches(guess: string, word: string) {
  const value = guess.trim().toLowerCase()
  return value.length > 0 && levenshtein(value, word.trim().toLowerCase()) <= 1
}
