import { Ghost } from '../../shared/ui/Background'

/** A crowd bobbing at the surface while one ghost dives down to the treasure. */
export function RareAnswerArt() {
  return <div className="ra-art" aria-hidden="true">
    <div className="ra-water"/>
    {[1, 1, 1, 1].map((id, i) => <div key={i} className={'ra-float f' + i}><Ghost id={id}/></div>)}
    <div className="ra-diver"><Ghost id={3}/></div>
    <svg viewBox="0 0 60 40" className="ra-gem"><path d="M14 4h32l12 13-28 21L2 17z" fill="#ffe08a" stroke="#fff6cf" strokeWidth="2.5" strokeLinejoin="round"/><path d="M2 17h56M22 17l8 21 8-21-8-13z" fill="none" stroke="#c98a1c" strokeWidth="2" strokeLinejoin="round"/></svg>
  </div>
}
