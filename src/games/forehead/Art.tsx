import { Ghost } from '../../shared/ui/Background'

/** A ghost with a phone on its forehead while two friends shout clues. */
export function ForeheadArt() {
  return <div className="performers fg-art" aria-hidden="true">
    <svg className="stage-lights" viewBox="0 0 420 184">
      <defs>
        <radialGradient id="fg-glow" cx=".5" cy="1" r=".75">
          <stop stopColor="#f4ff9a" stopOpacity=".42"/><stop offset="1" stopColor="#c6ff6a" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="210" cy="184" rx="190" ry="120" fill="url(#fg-glow)"/>
      <g fill="#fff6b0">
        <path d="M176 10Q178 26 189 27Q178 28 176 44Q174 28 163 27Q174 26 176 10M392 112Q393 124 402 125Q393 126 392 138Q391 126 382 125Q391 124 392 112"/>
        <circle cx="28" cy="134" r="3"/><circle cx="246" cy="14" r="2.5"/>
      </g>
      <g strokeLinejoin="round">
        <path d="M40 32Q40 12 66 12H98Q122 12 122 32T98 52H78L62 66 66 52Q40 52 40 32" fill="#fff4c4" stroke="#ffd66b" strokeWidth="2"/>
        <path d="M81 22V34M81 41.5v.5" stroke="#6b3a12" strokeWidth="6" strokeLinecap="round"/>
        <path d="M306 34Q306 14 332 14H362Q386 14 386 34T362 54H350L360 68 336 54H332Q306 54 306 34" fill="#d9fff4" stroke="#7af0d1" strokeWidth="2"/>
        <g fill="#0f5a4f"><circle cx="332" cy="34" r="4"/><circle cx="346" cy="34" r="4"/><circle cx="360" cy="34" r="4"/></g>
      </g>
      <path d="m126 70 12-7m-10 20 14-2"stroke="#ffe27a" strokeWidth="5" strokeLinecap="round"/>
      <path d="m294 76-12-8m10 22-14-3" stroke="#8af5da" strokeWidth="5" strokeLinecap="round"/>
    </svg>
    <div className="cast cast-left"><Ghost id={3}/></div>
    <div className="cast cast-right"><Ghost id={1}/></div>
    <div className="cast lead fg-lead">
      <Ghost id={5}/>
      <svg viewBox="0 0 160 193" className="costume">
        <g fill="none" stroke="#f7ffb0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 82Q4 58 18 36m-9 6 9-6 5 10"/>
          <path d="M146 82Q156 58 142 36m9 6-9-6-5 10"/>
        </g>
        <g transform="rotate(-6 80 52)">
          <rect x="24" y="24" width="112" height="58" rx="13" fill="#1d1a33" stroke="#d6ff86" strokeWidth="3"/>
          <rect x="33" y="31" width="94" height="44" rx="7" fill="#d9ff7d"/>
          <path d="M33 38q0-7 7-7h30L33 64Z" fill="#fff" opacity=".35"/>
          <path d="M72 46q0-9 9-9t9 8q0 6-8 9v4" fill="none" stroke="#2b3a10" strokeWidth="5" strokeLinecap="round"/>
          <circle cx="82" cy="67" r="3.3" fill="#2b3a10"/>
          <circle cx="130" cy="53" r="2.3" fill="#47406e"/>
        </g>
      </svg>
    </div>
  </div>
}
