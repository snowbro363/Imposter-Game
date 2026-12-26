/** A random source returning floats in [0, 1), like Math.random. */
export type Random = () => number

/** Small, fast, seedable PRNG (mulberry32). Use in tests and anywhere a draw must be replayable. */
export function seeded(seed: number): Random {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Integer in [0, max). */
export function randomInt(max: number, random: Random = Math.random): number {
  return Math.floor(random() * max)
}

/** One element, or undefined for an empty list. */
export function pick<T>(values: readonly T[], random: Random = Math.random): T | undefined {
  return values[randomInt(values.length, random)]
}

/** Float in [min, max). */
export function between(min: number, max: number, random: Random = Math.random): number {
  return min + random() * (max - min)
}

/**
 * Pick `count` distinct items, each draw weighted by `weight(item)`. Items with weight 0 are only
 * chosen when nothing else is left.
 */
export function weightedSample<T>(values: readonly T[], count: number, weight: (value: T) => number,
  random: Random = Math.random): T[] {
  const pool = [...values]
  const chosen: T[] = []
  while (chosen.length < count && pool.length) {
    const weights = pool.map(v => Math.max(0, weight(v)))
    const total = weights.reduce((a, b) => a + b, 0)
    let index: number
    if (total > 0) {
      let roll = random() * total
      index = weights.findIndex(w => (roll -= w) < 0)
      if (index < 0) index = pool.length - 1
    } else index = randomInt(pool.length, random)
    chosen.push(pool.splice(index, 1)[0]!)
  }
  return chosen
}

/** Random numbers from the device's cryptographic source, falling back to Math.random. */
export const secureRandom: Random = () => {
  if (typeof crypto === 'undefined' || !crypto.getRandomValues) return Math.random()
  return crypto.getRandomValues(new Uint32Array(1))[0]! / 4294967296
}
