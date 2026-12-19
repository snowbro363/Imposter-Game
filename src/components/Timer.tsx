import { useTimer } from '../hooks/useTimer'
import { Button, Icon } from './UI'

export function Timer({ seconds, muted, end }: { seconds: number; muted: boolean; end: () => void }) {
  const { left, fraction, paused, toggle, extend } = useTimer(seconds, muted, end)
  return <>
    <div className={'dial' + (left <= 10 ? ' danger' : '')}>
      <svg viewBox="0 0 110 110" aria-hidden="true">
        <circle cx="55" cy="55" r="50" stroke="#ffffff12"/>
        <circle cx="55" cy="55" r="50" stroke="currentColor" pathLength="1"
          strokeDasharray="1" strokeDashoffset={1 - fraction} strokeLinecap="round"/>
      </svg>
      <time role="timer">{Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</time>
    </div>
    <div className="controls">
      <Button className="secondary" onClick={toggle}><Icon name={paused ? 'play' : 'pause'}/>{paused ? 'Resume' : 'Pause'}</Button>
      <Button className="secondary" onClick={extend}>+30s</Button>
    </div>
    <Button className="text" onClick={end}>End early <Icon name="arrow" size={17}/></Button>
  </>
}
