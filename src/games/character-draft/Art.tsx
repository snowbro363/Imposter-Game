import { Ghost } from '../../shared/ui/Background'

function Hero({ id }: { id: number }) {
  return <div className="cd-art-hero">
    <Ghost id={id}/>
    <svg viewBox="0 0 100 100">
      <path d="M22 44Q36 32 50 42Q64 32 78 44Q76 60 62 57Q54 54 50 50Q46 54 38 57Q24 60 22 44Z" fill="#1c1030"/>
      <path d="M30 46l12 3q-2 6-7 4-5-2-5-7M70 46l-12 3q2 6 7 4 5-2 5-7" fill="#fff"/>
    </svg>
  </div>
}

/** Chooser and setup art: three rolling cards of masked ghosts, the middle one picked. */
export function CharacterDraftArt() {
  return <div className="cd-art" aria-hidden="true">
    {[4, 6, 5].map((id, i) => <div key={id} className={'cd-art-card' + (i === 1 ? ' picked' : '')}>
      <div className="cd-art-strip"><Hero id={id}/><Hero id={(id + 3) % 12}/><Hero id={id}/></div>
    </div>)}
  </div>
}
