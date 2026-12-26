import { Ghost } from '../../shared/ui/Background'

/** Two ghosts on moving columns, one always overtaking the other. */
export function HigherLowerArt() {
  return <div className="hl-art" aria-hidden="true">
    <div className="hl-col down"><Ghost id={4}/><i/></div>
    <svg viewBox="0 0 60 100" className="hl-arrows"><path className="hl-up" d="M30 6l20 26H39v14H21V32H10z"/><path className="hl-down" d="M30 94l20-26H39V54H21v14H10z"/></svg>
    <div className="hl-col up"><Ghost id={3}/><i/></div>
  </div>
}
