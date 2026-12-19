import { randomInt, type Random } from './rng'

/**
 * A "bag" draw: every item comes out once before any item repeats. The used ids are kept by the
 * caller (usually in localStorage via `readHistory`/`writeHistory`) so the bag survives refreshes
 * and later visits.
 */
export interface BagDraw<T> {
  item: T
  /** The history to store after this draw. */
  used: string[]
  /** True when every item had been used, so the history started over. */
  reset: boolean
}

export function drawFromBag<T>(items: readonly T[], idOf: (item: T) => string, used: readonly string[],
  random: Random = Math.random, avoid?: string): BagDraw<T> | undefined {
  if (!items.length) return undefined
  const seen = new Set(used)
  let fresh = items.filter(item => !seen.has(idOf(item)))
  let reset = false
  if (!fresh.length) {
    reset = true
    // Start over, but avoid handing out the item that was just played.
    fresh = items.length > 1 && avoid !== undefined ? items.filter(item => idOf(item) !== avoid) : [...items]
  }
  const item = fresh[randomInt(fresh.length, random)]!
  const id = idOf(item)
  // Only keep ids that still exist so removed content does not block the bag forever.
  const valid = new Set(items.map(idOf))
  const kept = reset ? [] : used.filter(u => valid.has(u))
  return { item, used: [...kept, id], reset }
}

/**
 * Draw `count` distinct items in one go, e.g. for a whole match deck. The returned history keeps
 * every earlier id plus this whole deal. If the bag runs out mid-deal, the new cycle starts with
 * everything dealt in this call.
 */
export function drawManyFromBag<T>(items: readonly T[], idOf: (item: T) => string, used: readonly string[],
  count: number, random: Random = Math.random): { items: T[]; used: string[]; reset: boolean } {
  const valid = new Set(items.map(idOf))
  // Only keep ids that still exist so removed content does not block the bag forever.
  let history = used.filter(u => valid.has(u))
  let reset = false
  const out: T[] = []
  const dealt = new Set<string>()
  while (out.length < Math.min(count, items.length)) {
    const pool = items.filter(item => !dealt.has(idOf(item)))
    const seen = new Set(history)
    let fresh = pool.filter(item => !seen.has(idOf(item)))
    if (!fresh.length) {
      reset = true
      history = [...dealt]
      fresh = pool
    }
    const item = fresh[randomInt(fresh.length, random)]!
    out.push(item)
    dealt.add(idOf(item))
    history.push(idOf(item))
  }
  return { items: out, used: history, reset }
}

const prefix = 'bag.v1.'

export function readHistory(key: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(prefix + key) ?? '[]')
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

export function writeHistory(key: string, used: readonly string[]) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(used))
  } catch { /* History is a nicety; play continues without it. */ }
}

/** Forget history for every key that starts with `keyPrefix` (or everything when omitted). */
export function clearHistory(keyPrefix = '') {
  try {
    for (const key of Object.keys(localStorage))
      if (key.startsWith(prefix + keyPrefix)) localStorage.removeItem(key)
  } catch { /* Storage unavailable. */ }
}
