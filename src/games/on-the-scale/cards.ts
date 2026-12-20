import { spectrumId, type Spectrum, type SpectrumPack } from '../../content/prompts/on-the-scale'
import { drawFromBag, readHistory, writeHistory } from '../../shared/lib/bag'
import type { Random } from '../../shared/lib/rng'
import { drawTarget } from './logic'

export const historyKey = (packId: string) => 'on-the-scale.' + packId

/**
 * Draw one spectrum from the chosen packs. Each pack keeps its own no-repeat history, so a card only
 * comes back once its whole pack has been played. Packs are weighted by how many unplayed cards they
 * still hold, so a small pack does not run dry long before a big one.
 */
export function drawSpectrum(packs: readonly SpectrumPack[], random: Random = Math.random, avoid?: Spectrum): Spectrum | undefined {
  const usable = packs.filter(p => p.spectra.length)
  if (!usable.length) return undefined
  const histories = usable.map(p => readHistory(historyKey(p.id)))
  const fresh = usable.map((p, i) => {
    const used = new Set(histories[i])
    return p.spectra.filter(s => !used.has(spectrumId(s))).length
  })
  const total = fresh.reduce((a, b) => a + b, 0)
  let index: number
  if (total > 0) {
    let roll = random() * total
    index = fresh.findIndex(n => (roll -= n) < 0)
    if (index < 0) index = fresh.findLastIndex(n => n > 0)
  } else index = Math.floor(random() * usable.length)
  const pack = usable[index]!
  const draw = drawFromBag(pack.spectra, spectrumId, histories[index]!, random, avoid && spectrumId(avoid))
  if (!draw) return undefined
  writeHistory(historyKey(pack.id), draw.used)
  return draw.item
}

/** A card and a hidden target, ready to dispatch. */
export function deal(packs: readonly SpectrumPack[], random: Random = Math.random, avoid?: Spectrum) {
  const card = drawSpectrum(packs, random, avoid)
  return card && { card, target: drawTarget(random) }
}
