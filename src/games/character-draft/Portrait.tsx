import { useState } from 'react'
import type { Character, Universe } from '../../content/universes/types'

const initials = (name: string) => name.replace(/^The | \(.*\)$/g, '').split(/[\s-]+/).map(w => w[0]).join('').slice(0, 2).toUpperCase()
const hue = (id: string) => [...id].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 360, 7)

function Picture({ src }: { src: string }) {
  const [state, setState] = useState<'loading' | 'shown' | 'failed'>('loading')
  if (state === 'failed') return null
  return <img src={src} alt="" crossOrigin="anonymous" decoding="sync" draggable={false} data-state={state}
    onLoad={() => setState('shown')} onError={() => setState('failed')}/>
}

/** A character's picture over a drawn stand-in, which is all you see offline. The name is always nearby as text. */
export function Portrait({ universe, character, large = false }: { universe: Universe; character: Character; large?: boolean }) {
  const small = universe.portrait(character.id, 'small')
  return <span className="cd-portrait" aria-hidden="true" style={{ '--hue': hue(character.id) } as React.CSSProperties}>
    <span className="cd-initials">{initials(character.name)}</span>
    <Picture key={small} src={small}/>
    {large && <Picture key={character.id} src={universe.portrait(character.id, 'large')}/>}
  </span>
}
