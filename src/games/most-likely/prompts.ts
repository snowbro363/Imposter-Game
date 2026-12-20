import type { PromptPack } from '../../content/schema'
import { drawFromBag, readHistory, writeHistory } from '../../shared/lib/bag'
import type { Random } from '../../shared/lib/rng'

export const historyKey = (packId: string) => 'most-likely.' + packId

/**
 * Draw one prompt from the chosen packs. Each pack keeps its own no-repeat history in storage, so a
 * prompt only comes back once every prompt in its pack has been played, across matches and visits.
 * Packs are weighted by how many unplayed prompts they still hold, so a big pack does not run dry
 * long before a small one.
 */
export function drawPrompt(packs: readonly PromptPack[], random: Random = Math.random, avoid?: string): string | undefined {
  const usable = packs.filter(p => p.prompts.length)
  if (!usable.length) return undefined
  const histories = usable.map(p => readHistory(historyKey(p.id)))
  const fresh = usable.map((p, i) => {
    const used = new Set(histories[i])
    return p.prompts.filter(prompt => !used.has(prompt)).length
  })
  const total = fresh.reduce((a, b) => a + b, 0)
  let index: number
  if (total > 0) {
    let roll = random() * total
    index = fresh.findIndex(n => (roll -= n) < 0)
    if (index < 0) index = fresh.findLastIndex(n => n > 0)
  } else index = Math.floor(random() * usable.length)
  const pack = usable[index]!
  const draw = drawFromBag(pack.prompts, prompt => prompt, histories[index]!, random, avoid)
  if (!draw) return undefined
  writeHistory(historyKey(pack.id), draw.used)
  return draw.item
}
