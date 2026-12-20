import { Ghost } from '../../shared/ui/Background'

const tiles = [0, 1, 2, 3, 4, 5, 6, 7]

/** A 2×4 board of glowing tiles with a highlight that steps across in reading order. */
export function BeatBoard({ className }: { className?: string }) {
  return <svg className={'bs-board-art ' + (className ?? '')} viewBox="0 0 184 84" aria-hidden="true">
    {tiles.map(i => <rect key={i} x={2 + (i % 4) * 46} y={2 + Math.floor(i / 4) * 42} width="40" height="36" rx="9"
      fill="#2a1847" stroke="#ff8ee0" strokeOpacity=".45" strokeWidth="2"/>)}
    <g fill="#ffd6f3" opacity=".75">
      <circle cx="22" cy="20" r="7"/><path d="M60 28 68 11 76 28Z"/><rect x="107" y="13" width="14" height="14" rx="3"/>
      <circle cx="160" cy="20" r="7"/><path d="M14 62H30M22 54V70" stroke="#ffd6f3" strokeWidth="5" strokeLinecap="round"/>
      <circle cx="68" cy="62" r="7"/><path d="M106 70 114 53 122 70Z"/><circle cx="160" cy="62" r="7"/>
    </g>
    <rect className="bs-cursor" x="2" y="2" width="40" height="36" rx="9" fill="#ff8ee033" stroke="#fff1a8" strokeWidth="3.5"/>
  </svg>
}

/** Chooser card art: a ghost in headphones calls out the board while two friends bop along. */
export function BeatArt() {
  return <div className="performers bs-art" aria-hidden="true">
    <svg className="stage-lights" viewBox="0 0 420 184">
      <defs>
        <radialGradient id="bs-glow" cx=".5" cy="1" r=".75">
          <stop stopColor="#ff9be6" stopOpacity=".4"/><stop offset="1" stopColor="#7d5cff" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="210" cy="184" rx="200" ry="120" fill="url(#bs-glow)"/>
      <g transform="translate(118 6)"><BeatBoardTiles/></g>
      <g fill="#9ff3ff">
        <path d="M52 40v26a7 6 0 1 1-4-5V34l18-4v6Z"/>
        <path d="M362 58v22a6 5 0 1 1-4-4.5V52l14-3v6Z"/>
      </g>
      <g fill="#fff3a8">
        <path d="M96 96Q98 110 108 111Q98 112 96 126Q94 112 84 111Q94 110 96 96M330 10Q331 22 340 23Q331 24 330 36Q329 24 320 23Q329 22 330 10"/>
        <circle cx="30" cy="120" r="3"/><circle cx="392" cy="122" r="3"/>
      </g>
    </svg>
    <div className="cast cast-left"><Ghost id={1}/></div>
    <div className="cast cast-right"><Ghost id={7}/></div>
    <div className="cast lead">
      <Ghost id={2}/>
      <svg viewBox="0 0 160 193" className="costume">
        <path d="M20 88Q18 30 80 28Q142 30 140 88" fill="none" stroke="#2c2350" strokeWidth="9" strokeLinecap="round"/>
        <path d="M20 88Q18 30 80 28Q142 30 140 88" fill="none" stroke="#ff8ee0" strokeWidth="4" strokeLinecap="round"/>
        <rect x="4" y="76" width="26" height="42" rx="11" fill="#3a2a6b" stroke="#ff8ee0" strokeWidth="3"/>
        <rect x="130" y="76" width="26" height="42" rx="11" fill="#3a2a6b" stroke="#ff8ee0" strokeWidth="3"/>
        <circle cx="17" cy="97" r="5" fill="#9ff3ff"/><circle cx="143" cy="97" r="5" fill="#9ff3ff"/>
      </svg>
    </div>
  </div>
}

/** The board's tiles for the chooser card, drawn inside the stage-lights SVG. */
function BeatBoardTiles() {
  return <>
    {tiles.map(i => <rect key={i} x={(i % 4) * 46} y={Math.floor(i / 4) * 38} width="40" height="32" rx="8"
      fill="#2a1847" fillOpacity=".75" stroke="#ff8ee0" strokeOpacity=".5" strokeWidth="2"/>)}
    <rect className="bs-cursor" width="40" height="32" rx="8" fill="#ff8ee040" stroke="#fff1a8" strokeWidth="3"/>
  </>
}
