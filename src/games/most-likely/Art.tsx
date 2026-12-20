import { Ghost } from '../../shared/ui/Background'

/** A floating ghost hand pointing right, index finger out. Drawn in a 120 × 80 box. */
function Hand({ fill, stroke }: { fill: string; stroke: string }) {
  return <g strokeLinejoin="round" strokeLinecap="round">
    <rect x="4" y="34" width="20" height="26" rx="8" fill={stroke} opacity=".55"/>
    <rect x="16" y="26" width="50" height="42" rx="18" fill={fill} stroke={stroke} strokeWidth="3"/>
    <rect x="46" y="26" width="68" height="17" rx="8.5" fill={fill} stroke={stroke} strokeWidth="3"/>
    <path d="M30 27Q34 12 52 18Q56 24 46 30" fill={fill} stroke={stroke} strokeWidth="3"/>
    <path d="M60 46q9 1 9 6.5T60 59M57 58q7 1 7 5.5T56 69" fill="none" stroke={stroke} strokeWidth="3"/>
    <path d="M26 36q4-6 12-7" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="4"/>
  </g>
}

/** The setup hero: one big hand pointing left, at the game's title. */
export function PointingHand({ className }: { className?: string }) {
  return <svg className={'ml-hand ' + (className ?? '')} viewBox="0 0 120 80" aria-hidden="true">
    <g transform="translate(120 0) scale(-1 1)"><Hand fill="#ffd1e7" stroke="#d43b7f"/></g>
  </svg>
}

/** Chooser card art: four ghosts point their floating hands at one startled ghost in the spotlight. */
export function MostLikelyArt() {
  return <div className="performers ml-art" aria-hidden="true">
    <svg className="stage-lights" viewBox="0 0 420 184">
      <path d="M210 184L150 0H270Z" fill="#fff2b0" opacity=".2"/>
      <ellipse cx="210" cy="176" rx="62" ry="9" fill="#fff2b0" opacity=".22"/>
      <g fill="#fff0a8">
        <path d="M44 24Q46 40 58 42Q46 44 44 60Q42 44 30 42Q42 40 44 24M378 18Q380 32 391 34Q380 36 378 50Q376 36 365 34Q376 32 378 18"/>
        <circle cx="120" cy="30" r="3"/><circle cx="306" cy="40" r="3"/><circle cx="20" cy="96" r="2.5"/><circle cx="402" cy="100" r="2.5"/>
      </g>
    </svg>
    <div className="cast ml-far-left"><Ghost id={5}/></div>
    <div className="cast ml-far-right"><Ghost id={1}/></div>
    <div className="cast ml-near-left"><Ghost id={3}/></div>
    <div className="cast ml-near-right"><Ghost id={4}/></div>
    <div className="cast ml-target"><Ghost id={2}/></div>
    <svg className="ml-pointers" viewBox="0 0 420 184">
      <g className="ml-shock" stroke="#fff3a2" strokeWidth="5" strokeLinecap="round">
        <path d="M184 36l-8-14M210 28V12M236 36l8-14"/>
      </g>
      <g className="ml-point ml-point-left">
        <g transform="translate(28 58) rotate(18) scale(.64)"><Hand fill="#befc99" stroke="#23905a"/></g>
        <g transform="translate(96 98) rotate(2) scale(.64)"><Hand fill="#fff29c" stroke="#ef782f"/></g>
      </g>
      <g className="ml-point ml-point-right">
        <g transform="translate(392 58) scale(-1 1) rotate(18) scale(.64)"><Hand fill="#97fff2" stroke="#118b9d"/></g>
        <g transform="translate(324 98) scale(-1 1) rotate(2) scale(.64)"><Hand fill="#a2eaff" stroke="#4451ed"/></g>
      </g>
    </svg>
  </div>
}
