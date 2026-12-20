import { Ghost } from '../../shared/ui/Background'

/** A small half-moon scale with its bands and needle, drawn in a 420×190 box. Art only, no game logic. */
function ArtDial({ id }: { id: string }) {
  return <svg className="sk-art-dial" viewBox="0 0 420 190">
    <defs>
      <radialGradient id={id} cx=".5" cy="1" r="1">
        <stop offset=".1" stopColor="#4a35a0"/><stop offset=".85" stopColor="#211a4d"/><stop offset="1" stopColor="#17123a"/>
      </radialGradient>
    </defs>
    <path d="M86 196A124 124 0 0 1 334 196Z" fill={'url(#' + id + ')'} stroke="#cdb8ff" strokeWidth="3"/>
    {/* Bands around a target a little right of center. */}
    <path d="M210 196L241 76A124 124 0 0 1 315 130Z" fill="#7fd8ff" opacity=".85"/>
    <path d="M210 196L259 82A124 124 0 0 1 303 114Z" fill="#ff8fc0"/>
    <path d="M210 196L273 89A124 124 0 0 1 292 103Z" fill="#ffe066"/>
    <g stroke="#ffffff70" strokeWidth="3" strokeLinecap="round">
      <path d="M98 190h10M312 190h10M210 72v12M122 108l9 9M298 108l-9 9"/>
    </g>
    <path d="M210 190L148 110" stroke="#fff" strokeWidth="5" strokeLinecap="round"/>
    <circle cx="161" cy="128" r="9" fill="#b69bff" stroke="#fff" strokeWidth="3"/>
    <circle cx="210" cy="190" r="11" fill="#fff"/>
    {/* Hands gripping the rim. */}
    <ellipse cx="174" cy="76" rx="11" ry="8" fill="#31dec9" stroke="#97fff2" strokeWidth="2"/>
    <ellipse cx="246" cy="76" rx="11" ry="8" fill="#31dec9" stroke="#97fff2" strokeWidth="2"/>
  </svg>
}

/** Chooser card art: a ghost peeks over the top of a scale while a friend points at the needle. */
export function OnTheScaleArt() {
  return <div className="performers sk-art" aria-hidden="true">
    <svg className="stage-lights" viewBox="0 0 420 190">
      <path d="M210 190L130 0H180L210 110 240 0H290Z" fill="#c9b6ff" opacity=".13"/>
      <g fill="#fff0a8">
        <path d="M66 30Q68 46 80 48Q68 50 66 66Q64 50 52 48Q64 46 66 30M358 26Q360 40 371 42Q360 44 358 58Q356 44 345 42Q356 40 358 26"/>
        <circle cx="40" cy="108" r="3"/><circle cx="386" cy="112" r="3"/><circle cx="306" cy="58" r="2.5"/><circle cx="112" cy="64" r="2.5"/>
      </g>
    </svg>
    <div className="sk-peek"><Ghost id={1}/></div>
    <ArtDial id="sk-art-face"/>
    <div className="cast cast-left"><Ghost id={3}/></div>
    <div className="cast cast-right"><Ghost id={7}/></div>
  </div>
}

/** The setup hero's version: one ghost peeking over the scale. */
export function HeroDial() {
  return <div className="sk-hero-art" aria-hidden="true">
    <div className="sk-peek"><Ghost id={1}/></div>
    <ArtDial id="sk-hero-face"/>
  </div>
}
