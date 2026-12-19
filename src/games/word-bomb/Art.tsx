import { Ghost } from '../../shared/ui/Background'

/** A round bomb with a short lit fuse. `className` sizes it; the fuse spark flickers in CSS. */
export function Bomb({ className }: { className?: string }) {
  return <svg className={'wb-bomb ' + (className ?? '')} viewBox="0 0 120 120" aria-hidden="true">
    <defs>
      <radialGradient id="wb-shell" cx=".34" cy=".3" r=".8">
        <stop stopColor="#7a6aa8"/><stop offset=".45" stopColor="#35295a"/><stop offset="1" stopColor="#140f29"/>
      </radialGradient>
    </defs>
    <path d="M78 30Q90 10 104 16" stroke="#c9a77a" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="4 3"/>
    <rect x="64" y="25" width="22" height="15" rx="4" transform="rotate(32 75 32)" fill="#4b3f70" stroke="#9a88d1" strokeWidth="1.5"/>
    <circle cx="56" cy="70" r="40" fill="url(#wb-shell)" stroke="#8d7cc4" strokeWidth="2"/>
    <path d="M30 56Q36 40 52 36" stroke="#fff" strokeOpacity=".5" strokeWidth="6" fill="none" strokeLinecap="round"/>
    <g className="wb-spark">
      <path d="M105 3Q107 14 116 16Q107 18 105 29Q103 18 94 16Q103 14 105 3Z" fill="#fff3a2"/>
      <circle cx="105" cy="16" r="5" fill="#ff9b45"/>
    </g>
  </svg>
}

/** Chooser card art: one ghost holds a lit bomb while two friends edge away. */
export function BombArt() {
  return <div className="performers wb-art" aria-hidden="true">
    <svg className="stage-lights" viewBox="0 0 420 190">
      <path d="M210 190L120 0H175L210 120 245 0H300Z" fill="#ffd28a" opacity=".16"/>
      <g fill="#fff0a8">
        <path d="M70 34Q72 52 86 54Q72 56 70 74Q68 56 54 54Q68 52 70 34M352 22Q354 38 366 40Q354 42 352 58Q350 42 338 40Q350 38 352 22"/>
        <circle cx="38" cy="112" r="3"/><circle cx="384" cy="118" r="3"/><circle cx="300" cy="70" r="2.5"/>
      </g>
      <g stroke="#ffcf7d" strokeWidth="5" strokeLinecap="round">
        <path d="M95 96 80 92m18-14-10-9M327 98l15-3m-19-14 11-9"/>
      </g>
      <g fill="#9fe7ff">
        <path d="M118 120q6 9 0 13-6-4 0-13M299 116q6 9 0 13-6-4 0-13"/>
      </g>
    </svg>
    <div className="cast cast-left"><Ghost id={4}/></div>
    <div className="cast cast-right"><Ghost id={8}/></div>
    <div className="cast lead">
      <Ghost id={3}/>
      <svg viewBox="0 0 160 193" className="costume">
        <defs>
          <radialGradient id="wb-card-shell" cx=".34" cy=".3" r=".8">
            <stop stopColor="#7a6aa8"/><stop offset=".45" stopColor="#35295a"/><stop offset="1" stopColor="#140f29"/>
          </radialGradient>
        </defs>
        <path d="M100 116Q112 96 128 100" stroke="#c9a77a" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="4 3"/>
        <rect x="88" y="110" width="20" height="13" rx="4" transform="rotate(30 98 116)" fill="#4b3f70" stroke="#9a88d1" strokeWidth="1.5"/>
        <circle cx="80" cy="148" r="34" fill="url(#wb-card-shell)" stroke="#8d7cc4" strokeWidth="2"/>
        <path d="M58 136Q63 122 77 118" stroke="#fff" strokeOpacity=".5" strokeWidth="5" fill="none" strokeLinecap="round"/>
        <g className="wb-spark">
          <path d="M131 86Q133 96 141 98Q133 100 131 110Q129 100 121 98Q129 96 131 86Z" fill="#fff3a2"/>
          <circle cx="131" cy="98" r="4.5" fill="#ff9b45"/>
        </g>
        <ellipse cx="47" cy="150" rx="10" ry="8" fill="#ffbd4a" stroke="#fff29c" strokeWidth="1.5"/>
        <ellipse cx="113" cy="152" rx="10" ry="8" fill="#ffbd4a" stroke="#fff29c" strokeWidth="1.5"/>
      </svg>
    </div>
  </div>
}

/** The blast on the boom screen. */
export function Blast() {
  return <svg className="wb-blast" viewBox="0 0 200 200" aria-hidden="true">
    <path d="M100 4 116 58 160 20 146 74 198 70 152 104 196 136 142 130 156 186 112 146 100 198 88 146 44 186 58 130 4 136 48 104 2 70 54 74 40 20 84 58Z" fill="#ff5b4a"/>
    <path d="M100 32 111 72 144 46 133 84 172 84 138 104 168 128 128 122 136 162 106 132 100 170 94 132 64 162 72 122 32 128 62 104 28 84 67 84 56 46 89 72Z" fill="#ffb347"/>
    <circle cx="100" cy="102" r="30" fill="#fff2a6"/>
  </svg>
}
