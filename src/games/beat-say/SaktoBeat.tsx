import { useEffect, useRef, useState, type Dispatch } from 'react'
import { motion } from 'motion/react'
import type { BeatGrid } from '../../content/prompts/beat-say'
import { startBeatLoop } from '../../shared/audio/scheduler'
import { audioOutput, playSound, stopSounds } from '../../shared/audio/sounds'
import { useWakeLock } from '../../shared/hooks/useWakeLock'
import { usePrefs } from '../../shared/prefs'
import { Ghost } from '../../shared/ui/Background'
import { Button, Icon } from '../../shared/ui/UI'
import { playBeat } from './beat'
import { drawGrid } from './grids'
import { bpmFor, countIn, cueAt, finalBeat, levelName, levels, maxLevel, roster, sameCue, winners,
  type Action, type Cue, type Match } from './logic'
import { Setup } from './Setup'

interface Props {
  match: Match
  send: Dispatch<Action>
  paused: boolean
  home: () => void
}

function KeepAwake() {
  useWakeLock()
  return null
}

/** Stays true once the shell pauses or the tab hides, until the players tap Restart. */
function useHold(paused: boolean) {
  const [held, setHeld] = useState(false)
  const [wasPaused, setWasPaused] = useState(paused)
  if (paused !== wasPaused) {
    setWasPaused(paused)
    if (paused) setHeld(true)
  }
  useEffect(() => {
    const hide = () => { if (document.hidden) setHeld(true) }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [])
  return [held || paused, setHeld] as const
}

/** Wake the audio clock inside a tap, so browsers let it run (even muted, it drives the lights). */
function wakeAudio() {
  try {
    audioOutput()
  } catch { /* No audio: the lights follow a performance clock instead. */ }
}

/** How late the speakers are behind the audio clock, so the lights match what players hear. */
function speakerDelay(): number {
  try {
    const audio = audioOutput()?.audio
    const delay = audio ? (audio.outputLatency || audio.baseLatency || 0) : 0
    return Math.min(Math.max(delay, 0), .5)
  } catch {
    return 0
  }
}

function MutedNote() {
  const { muted } = usePrefs()
  return muted ? <p className="sb-muted"><Icon name="mute" size={18}/>Sound is off. Follow the lights, or turn sound on for the beat.</p> : null
}

function Scoreboard({ match, highlight, sort = false }: { match: Match; highlight?: number; sort?: boolean }) {
  const players = roster(match.settings)
  const rows = players.map((name, i) => ({ name, i, best: match.best[i] ?? 0, done: match.done[i] ?? false }))
  if (sort) rows.sort((a, b) => b.best - a.best || a.i - b.i)
  return <ul className="sb-scores">
    {rows.map(({ name, i, best, done }) => {
      const cleared = best >= maxLevel
      return <li key={i} className={done && !cleared ? 'out' : ''} aria-current={i === highlight || undefined}>
        <Ghost id={i % 12}/><span className="name">{name}</span>
        {done && !cleared && <em>Out</em>}
        <b>{cleared ? 'Cleared!' : best ? 'Level ' + best : '—'}</b>
      </li>
    })}
  </ul>
}

function Ladder({ level }: { level: number }) {
  return <ol className="sb-ladder" aria-label={'Level ' + level + ' of ' + maxLevel}>
    {levels.map(l => <li key={l.level} className={l.level < level ? 'past' : l.level === level ? 'now' : ''}>
      <b>{l.level}</b><span>{l.bpm}</span>
    </li>)}
  </ol>
}

function Board({ grid, cue, labels, answers }: { grid: BeatGrid; cue: Cue; labels: boolean; answers: boolean }) {
  const lit = cue.kind === 'cell' ? cue.cell : -1
  const over = cue.kind === 'done' && !answers
  const words = answers || (labels && grid.set === 'pinoy')
  return <ol className={'sb-grid' + (cue.kind === 'count' ? ' counting' : '') + (answers ? ' answers' : '')}
    aria-label="Pictures, in reading order">
    {grid.cells.map((picture, i) => <li key={i} className={i === lit ? 'lit' : over || i < lit ? 'past' : ''}
      aria-current={i === lit || undefined}>
      <span className="sb-emoji" role="img" aria-label={picture.word}>{picture.emoji}</span>
      {words && <span className="sb-word">{picture.word}</span>}
      {answers && picture.en && <span className="sb-en">{picture.en}</span>}
    </li>)}
  </ol>
}

function Ready({ match, send }: Props) {
  const { muted } = usePrefs()
  const players = roster(match.settings)
  const solo = players.length === 1
  const { last, level } = match
  const name = players[match.turn]
  function go() {
    const grid = drawGrid(match.settings.sets, level)
    if (!grid) return
    wakeAudio()
    playSound('tap', muted)
    send({ type: 'go', grid })
  }
  return <>
    <KeepAwake/>
    <p className="eyebrow">Level {level} · {levelName(level)} · {bpmFor(level)} BPM</p>
    {last && <p className={'sb-last ' + (last.nailed ? 'nailed' : 'slipped')}>
      {solo ? 'You' : players[last.player]} {last.nailed ? 'nailed level ' + last.level + '!' : 'slipped on level ' + last.level + '.'}
    </p>}
    <Ghost id={match.turn % 12}/>
    <h1>{solo ? <>Level <strong>{level}</strong></> : <><strong>{name}</strong>’s turn</>}</h1>
    <p>Set the phone where everyone can see. Say each picture the moment it lights up.</p>
    <MutedNote/>
    <Button className="primary sb-go" onClick={go}><Icon name="play" size={22}/>Drop the beat</Button>
    <Ladder level={level}/>
    {!solo && <Scoreboard match={match} highlight={match.turn}/>}
  </>
}

function Run({ match, send, paused }: Props) {
  const { muted } = usePrefs()
  const players = roster(match.settings)
  const solo = players.length === 1
  const playing = match.phase === 'play'
  const [stopped, setHeld] = useHold(paused)
  const [cue, setCue] = useState<Cue>({ kind: 'wait' })
  const quiet = useRef(muted)
  useEffect(() => {
    quiet.current = muted
  }, [muted])
  const blocked = useRef(0)
  const grid = match.grid!
  const bpm = bpmFor(match.level)
  const running = playing && !stopped
  const { take } = match
  useEffect(() => {
    if (!running) return
    // Exact audio time of every beat, recorded as the scheduler books it.
    const times: number[] = []
    let finished = false
    let frame = 0
    const loop = startBeatLoop({
      bpm, delay: .3,
      onBeat: (index, time, audio, output) => {
        if (index > finalBeat) return
        times[index] = time
        if (quiet.current || !audio || !output) return
        try {
          playBeat(audio, output, index, time, bpm)
        } catch { /* The lights still run without sound. */ }
      },
    })
    const delay = quiet.current ? 0 : speakerDelay()
    const step = () => {
      const next = cueAt(times, loop.now() - delay)
      setCue(prev => sameCue(prev, next) ? prev : next)
      if (next.kind === 'done') {
        finished = true
        loop.stop()
        blocked.current = performance.now() + 400
        send({ type: 'ran' })
        return
      }
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(frame)
      loop.stop()
      // Cut drums already booked ahead, unless the run ended and the closing hit should ring.
      if (!finished) stopSounds()
    }
  }, [running, bpm, send, take])
  function restart() {
    wakeAudio()
    playSound('tap', muted)
    setHeld(false)
    setCue({ kind: 'wait' })
    send({ type: 'retry' })
  }
  function judge(nailed: boolean) {
    if (performance.now() < blocked.current) return
    blocked.current = Infinity
    playSound(nailed ? 'crew' : 'hide', muted)
    if (nailed) navigator.vibrate?.(40)
    send({ type: 'judge', nailed })
  }
  const name = players[match.turn]
  const counting = cue.kind === 'count' ? cue.beat : cue.kind === 'wait' ? -1 : countIn
  return <div className={'sb-run' + (stopped && playing ? ' held' : '')}>
    <KeepAwake/>
    <p className="eyebrow">{solo ? '' : name + ' · '}Level {match.level} · {bpm} BPM</p>
    {playing ? <div className="sb-count" aria-hidden="true">
      {Array.from({ length: countIn }, (_, i) => <motion.i key={i + '-' + (i <= counting)} className={i <= counting ? 'on' : ''}
        initial={i === counting ? { scale: 1.6 } : false} animate={{ scale: 1 }}>{i + 1}</motion.i>)}
      <span>{cue.kind === 'cell' ? 'Say it!' : 'Get ready'}</span>
    </div> : <h1 className="sb-ask">{solo ? 'Did you nail it?' : <>Did <strong>{name}</strong> nail it?</>}</h1>}
    <Board grid={grid} cue={playing ? cue : { kind: 'done' }} labels={match.settings.labels} answers={!playing}/>
    {playing ? <>
      <MutedNote/>
      {stopped ? <>
        <p className="note">Paused. The run starts over from the count-in.</p>
        <Button className="primary" disabled={paused} onClick={restart}><Icon name="loop"/>Restart the beat</Button>
      </> : <div className="sb-under">
        <Button className="text" onClick={restart}><Icon name="loop" size={18}/>Start over</Button>
        <Button className="sound" aria-label="Pause" onClick={() => {
          playSound('tap', muted)
          setHeld(true)
        }}><Icon name="pause"/></Button>
      </div>}
    </> : <>
      <div className="controls sb-judge">
        <Button className="secondary sb-slipped" onClick={() => judge(false)}><Icon name="close"/>Slipped</Button>
        <Button className="primary sb-nailed" onClick={() => judge(true)}><Icon name="check"/>Nailed it</Button>
      </div>
      <Button className="text" onClick={restart}><Icon name="loop" size={18}/>Run it back (no score)</Button>
    </>}
  </div>
}

function Results({ match, send, home }: Props) {
  const { muted } = usePrefs()
  const players = roster(match.settings)
  const top = winners(match)
  const best = Math.max(0, ...match.best)
  const solo = players.length === 1
  const title = solo
    ? best >= maxLevel ? 'Sakto Master!' : best ? 'You reached level ' + best : 'Sablay! Try again?'
    : !top.length ? 'Nobody nailed it!' : top.length === 1 ? players[top[0]!] + ' wins!' : 'It’s a tie!'
  const detail = solo
    ? best >= maxLevel ? 'You cleared all ' + maxLevel + ' levels at ' + bpmFor(maxLevel) + ' BPM.' : 'Level ' + (best + 1) + ' got you. Practice makes sakto.'
    : !top.length ? 'Everyone slipped on level 1. Rematch?'
    : top.length > 1 ? top.map(i => players[i]).join(' and ') + ' share the top level.'
    : best >= maxLevel ? 'Cleared every level. Sakto!' : 'Highest level: ' + best + '.'
  return <>
    <p className="eyebrow">{solo ? 'Practice run' : 'Final levels'}</p>
    <div className="sb-winners">{(top.length ? top : solo ? [0] : []).map(i => <Ghost key={i} id={i % 12}/>)}</div>
    <h1>{title}</h1>
    <p>{detail}</p>
    {!solo && <Scoreboard match={match} sort/>}
    <Button className="primary" onClick={() => {
      playSound('start', muted)
      send({ type: 'start' })
    }}><Icon name="loop"/>Play again</Button>
    <Button className="text" onClick={() => send({ type: 'setup' })}>Back to setup</Button>
    <Button className="text" onClick={home}>Choose a game</Button>
  </>
}

export function SaktoBeat(props: Props) {
  const { match, send } = props
  const { muted } = usePrefs()
  switch (match.phase) {
    case 'setup':
      return <Setup settings={match.settings} update={settings => send({ type: 'configure', settings })} start={() => {
        playSound('start', muted)
        send({ type: 'start' })
      }}/>
    case 'ready': return <Ready {...props}/>
    case 'play':
    case 'judge': return <Run {...props}/>
    case 'results': return <Results {...props}/>
  }
}
