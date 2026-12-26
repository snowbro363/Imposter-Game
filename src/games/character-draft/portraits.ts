import type { Character, Universe } from '../../content/universes/types'

/**
 * Portraits come from a public CDN rather than being bundled. Holding on to the loaded images keeps
 * the reel smooth: it only shows faces that are ready, so nothing pops in halfway through a roll.
 */
const ready = new Map<string, HTMLImageElement>()

function load(url: string): Promise<void> {
  return new Promise(resolve => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => {
      ready.set(url, image)
      resolve()
    }
    // Offline or missing: the card falls back to a drawn portrait.
    image.onerror = () => resolve()
    image.src = url
  })
}

/** Fetch the small portraits a few at a time. Returns a function that stops the queue. */
export function warmPortraits(universe: Universe, characters: readonly Character[]): () => void {
  const queue = characters.map(c => universe.portrait(c.id, 'small')).filter(url => !ready.has(url))
  let live = true
  const work = async () => {
    while (live && queue.length) await load(queue.shift()!)
  }
  for (let i = 0; i < 6; i++) void work()
  return () => { live = false }
}

/** Characters for the reel: only loaded faces once there are enough of them. */
export function reelPool(universe: Universe, characters: readonly Character[]): Character[] {
  const loaded = characters.filter(c => ready.has(universe.portrait(c.id, 'small')))
  return loaded.length >= 12 ? loaded : [...characters]
}
