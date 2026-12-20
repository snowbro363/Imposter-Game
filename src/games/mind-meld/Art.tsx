import { Ghost } from '../../shared/ui/Background'

const star = 'M0-14Q2-2 14 0Q2 2 0 14Q-2 2-14 0Q-2-2 0-14Z'

/** Two overlapping thought circles with a spark where they meet. `className` sizes it. */
export function MeldMark({ className }: { className?: string }) {
  return <svg className={'mm-mark ' + (className ?? '')} viewBox="0 0 140 100" aria-hidden="true">
    <circle cx="50" cy="50" r="38" fill="#ff7ad933" stroke="#ff9be3" strokeWidth="3"/>
    <circle cx="90" cy="50" r="38" fill="#63dcff33" stroke="#8fe8ff" strokeWidth="3"/>
    <path d="M70 19.5A38 38 0 0 1 70 80.5A38 38 0 0 1 70 19.5Z" fill="#ffe27a" opacity=".55"/>
    <g transform="translate(70 50)">
      <g className="mm-spark">
        <path d={star} transform="scale(1.35)" fill="#fff6b8"/>
        <circle r="4" fill="#ffd24a"/>
      </g>
    </g>
  </svg>
}

/** Chooser card art: two ghosts think the same thought, and a spark jumps between them. */
export function MeldArt() {
  return <div className="performers mm-art" aria-hidden="true">
    <svg className="stage-lights" viewBox="0 0 420 190">
      <path d="M210 190L150 0H270Z" fill="#ffe58a" opacity=".12"/>
      <g fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 9">
        <path d="M118 112Q160 70 196 104" stroke="#ff9be3"/>
        <path d="M302 112Q260 70 224 104" stroke="#8fe8ff"/>
      </g>
      <g transform="translate(96 42)">
        <circle cx="-2" cy="48" r="4" fill="#fff" opacity=".8"/><circle cx="6" cy="34" r="6.5" fill="#fff" opacity=".85"/>
        <ellipse cx="18" cy="2" rx="36" ry="27" fill="#fff" opacity=".93"/>
        <path d={star} transform="translate(18 2) scale(1.1)" fill="#e255b8"/>
      </g>
      <g transform="translate(324 42)">
        <circle cx="2" cy="48" r="4" fill="#fff" opacity=".8"/><circle cx="-6" cy="34" r="6.5" fill="#fff" opacity=".85"/>
        <ellipse cx="-18" cy="2" rx="36" ry="27" fill="#fff" opacity=".93"/>
        <path d={star} transform="translate(-18 2) scale(1.1)" fill="#1fa9d6"/>
      </g>
      <g transform="translate(210 112)">
        <circle r="30" fill="#ffe27a" opacity=".22"/>
        <g className="mm-spark">
          <path d={star} transform="scale(2.1)" fill="#fff6b8"/>
          <circle r="5" fill="#ffc93f"/>
        </g>
      </g>
      <g fill="#fff0a8">
        <path d={star} transform="translate(186 40) scale(.5)"/><path d={star} transform="translate(244 58) scale(.4)"/>
        <circle cx="30" cy="120" r="3"/><circle cx="392" cy="114" r="3"/><circle cx="170" cy="150" r="2.5"/><circle cx="252" cy="150" r="2.5"/>
      </g>
    </svg>
    <div className="cast cast-left"><Ghost id={2}/></div>
    <div className="cast cast-right"><Ghost id={8}/></div>
  </div>
}
