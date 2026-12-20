import { beatGrids, type BeatGrid, type BeatSet } from '../../content/prompts/beat-say'
import { drawFromBag, readHistory, writeHistory } from '../../shared/lib/bag'
import type { Random } from '../../shared/lib/rng'
import { maxLevel } from './logic'

/** One no-repeat history per set and level, so each pool cycles through all its grids. */
export const historyKey = (set: BeatSet, level: number) => 'sakto-beat.' + set + '.' + level

export const gridsFor = (set: BeatSet, level: number) => beatGrids.filter(g => g.set === set && g.level === level)

/** The level to draw from: this one if the chosen sets have grids for it, else the nearest that does. */
export function poolLevel(sets: readonly BeatSet[], level: number): number | undefined {
  for (let d = 0; d < maxLevel; d++)
    for (const l of [level - d, level + d])
      if (l >= 1 && l <= maxLevel && sets.some(s => gridsFor(s, l).length)) return l
  return undefined
}

/**
 * Draw a grid for a level from the chosen sets. A grid only comes back once every grid in its set
 * and level has been played, even across visits. Sets are weighted by how many unplayed grids they
 * still hold. `avoid` skips the grid just played when a pool starts over.
 */
export function drawGrid(sets: readonly BeatSet[], level: number, random: Random = Math.random,
  avoid?: string): BeatGrid | undefined {
  const at = poolLevel(sets, level)
  if (at === undefined) return undefined
  const pools = sets.map(set => ({ set, grids: gridsFor(set, at) })).filter(p => p.grids.length)
  const histories = pools.map(p => readHistory(historyKey(p.set, at)))
  const fresh = pools.map((p, i) => {
    const used = new Set(histories[i])
    return p.grids.filter(g => !used.has(g.id)).length
  })
  const total = fresh.reduce((a, b) => a + b, 0)
  let index: number
  if (total > 0) {
    let roll = random() * total
    index = fresh.findIndex(n => (roll -= n) < 0)
    if (index < 0) index = fresh.findLastIndex(n => n > 0)
  } else index = Math.floor(random() * pools.length)
  const pool = pools[index]!
  const draw = drawFromBag(pool.grids, g => g.id, histories[index]!, random, avoid)
  if (!draw) return undefined
  writeHistory(historyKey(pool.set, at), draw.used)
  return draw.item
}
