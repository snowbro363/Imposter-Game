import { useCallback, useEffect, useRef, useState, type Dispatch } from 'react'
import { motion } from 'motion/react'
import { playSound } from '../../shared/audio/sounds'
import { useTimer } from '../../shared/hooks/useTimer'
import { useWakeLock } from '../../shared/hooks/useWakeLock'
import { usePrefs } from '../../shared/prefs'
import { Ghost } from '../../shared/ui/Background'
import { Button, Icon } from '../../shared/ui/UI'
import { Blast, Bomb } from './Art'
import { startFuseTicks, playExplosion } from './audio'
import { activePacks, activePlayers, answerSeconds, bombWinner, drawFirst, drawFuse, isOut, leaders, nextActive,
  tickBpm, type Action, type Match } from './logic'
import { drawPrompt } from './prompts'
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

/** Stays true once the shell pauses or the tab hides, until the players tap Resume. */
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
  return [held || paused, held, setHeld] as const
}

function Pips({ count, max }: { count: number; max: number }) {
  return <span className="pips" role="img" aria-label={count + ' of ' + max + (max === 1 ? ' strike' : ' strikes')}>
    {Array.from({ length: max }, (_, i) => <i key={i} className={i < count ? 'on' : ''}/>)}
  </span>
}

function StrikeBoard({ match, highlight }: { match: Match; highlight?: number }) {
  const { players, strikes: max } = match.settings
  return <ul className="wb-board">
    {players.map((name, i) => <li key={i} className={isOut(match, i) ? 'out' : ''} aria-current={i === highlight || undefined}>
      <Ghost id={i % 12}/><span className="name">{name}</span>
      {isOut(match, i) ? <em>Out</em> : <Pips count={match.strikes[i] ?? 0} max={max}/>}
    </li>)}
  </ul>
}

function ScoreBoard({ match, highlight }: { match: Match; highlight?: number }) {
  const order = match.settings.players.map((name, i) => ({ name, i, score: match.scores[i] ?? 0 }))
  return <ul className="wb-board">
    {order.map(({ name, i, score }) => <li key={i} aria-current={i === highlight || undefined}>
      <Ghost id={i % 12}/><span className="name">{name}</span><b>{score}</b>
    </li>)}
  </ul>
}

function PromptCard({ label, prompt }: { label: string; prompt: string }) {
  return <div className="prompt-card wb-prompt">
    <p className="eyebrow">{label}</p>
    <motion.h1 key={prompt} initial={{ scale: .92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{prompt}</motion.h1>
  </div>
}

function Live({ match, send, paused }: Props) {
  const { muted } = usePrefs()
  const { players } = match.settings
  const [stopped, held, setHeld] = useHold(paused)
  const running = !stopped
  const bomb = useRef<HTMLDivElement>(null)
  const blocked = useRef(0)
  const burnedMs = useRef(0)
  const boom = useCallback(() => {
    playExplosion(muted)
    navigator.vibrate?.([260, 80, 420])
    send({ type: 'boom' })
  }, [muted, send])
  useEffect(() => {
    if (!running) return
    const started = performance.now()
    const base = burnedMs.current
    const burned = () => Math.min(1, (base + performance.now() - started) / match.fuse)
    const ticks = muted ? undefined : startFuseTicks(burned)
    let beat = 0
    const timer = window.setInterval(() => {
      const b = burned()
      ticks?.update()
      // Wobble in step with the ticks, in coarse steps so the CSS animation does not jitter.
      const next = Math.round(600 / tickBpm(b)) / 10
      if (next !== beat) {
        beat = next
        bomb.current?.style.setProperty('--beat', next + 's')
      }
      if (b >= 1) {
        clearInterval(timer)
        ticks?.stop()
        boom()
      }
    }, 40)
    return () => {
      burnedMs.current = base + performance.now() - started
      clearInterval(timer)
      ticks?.stop()
    }
  }, [running, muted, match.fuse, boom])
  function pass() {
    const now = performance.now()
    if (!running || now < blocked.current) return
    blocked.current = now + 350
    navigator.vibrate?.(15)
    send({ type: 'pass' })
  }
  const holder = players[match.holder]
  const next = players[nextActive(match, match.holder)]
  return <div className={'wb-live' + (stopped ? ' held' : '')}>
    <KeepAwake/>
    <PromptCard label="Say one, then pass" prompt={match.prompt}/>
    <div className="wb-fuse" ref={bomb}><Bomb/></div>
    <motion.h1 key={match.passes} className="wb-holder" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 520, damping: 30 }} aria-live="polite">
      <strong>{holder}</strong>’s turn
    </motion.h1>
    {stopped ? <>
      <p className="note">Paused. The fuse is waiting.</p>
      <Button className="primary wb-pass" disabled={paused} onClick={() => {
        playSound('tap', muted)
        setHeld(false)
      }}><Icon name="play"/>Resume</Button>
    </> : <>
      <Button className="primary wb-pass" onClick={pass} aria-label={'Pass to ' + next}>Pass <Icon name="arrow" size={28}/></Button>
      <div className="wb-under">
        <p className="note">Next: {next}</p>
        <Button className="sound" aria-label="Pause" disabled={held} onClick={() => {
          playSound('tap', muted)
          setHeld(true)
        }}><Icon name="pause"/></Button>
      </div>
    </>}
  </div>
}

function Boom({ match, send }: Props) {
  const { muted, adultContent } = usePrefs()
  const [choosing, setChoosing] = useState(false)
  const { players, strikes: max } = match.settings
  const struck = match.struck
  const name = players[struck]
  const out = isOut(match, struck)
  const over = bombWinner(match) !== undefined
  const others = players.map((_, i) => i).filter(i => i !== struck && !isOut(match, i))
  return <>
    <motion.div className="wb-boom" initial={{ scale: .2, rotate: -20 }} animate={{ scale: 1, rotate: 0, x: [0, -14, 12, -8, 6, 0] }}
      transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
      <Blast/><span>BOOM!</span>
    </motion.div>
    <h1><strong>{name}</strong> {out ? 'is out!' : 'takes a strike'}</h1>
    <Pips count={Math.min(match.strikes[struck] ?? 0, max)} max={max}/>
    {choosing ? <div className="wb-blame">
      <p>Who was really holding the phone?</p>
      <div className="choices">
        {others.map(i => <Button key={i} className="secondary" onClick={() => {
          playSound('vote', muted)
          send({ type: 'blame', player: i })
          setChoosing(false)
        }}><Ghost id={i % 12}/>{players[i]}</Button>)}
      </div>
      <Button className="text" onClick={() => setChoosing(false)}>Cancel</Button>
    </div> : <>
      <StrikeBoard match={match} highlight={struck}/>
      <Button className="primary" onClick={() => {
        if (over) {
          playSound('crew', muted)
          send({ type: 'next' })
          return
        }
        const prompt = drawPrompt(activePacks(match.settings, adultContent), Math.random, match.prompt)
        playSound('turn', muted)
        send({ type: 'next', prompt: prompt ?? match.prompt })
      }}>{over ? 'See the winner' : 'Next round'} <Icon name="arrow"/></Button>
      {others.length > 0 && <Button className="text" onClick={() => setChoosing(true)}>Wrong holder?</Button>}
    </>}
  </>
}

function Ready({ match, send }: Props) {
  const { muted, adultContent } = usePrefs()
  const left = activePlayers(match).length
  return <>
    <KeepAwake/>
    <p className="eyebrow">Round {match.round} · {left} players left</p>
    <PromptCard label="Say one" prompt={match.prompt}/>
    <h1><strong>{match.settings.players[match.holder]}</strong> starts</h1>
    <p>Hold the phone, say an answer out loud, then tap Pass and hand it to the next person.</p>
    <Button className="primary" onClick={() => {
      playSound('start', muted)
      send({ type: 'light', fuse: drawFuse() })
    }}><Icon name="play"/>Light the fuse</Button>
    <Button className="text" onClick={() => {
      const prompt = drawPrompt(activePacks(match.settings, adultContent), Math.random, match.prompt)
      if (prompt) {
        playSound('flip', muted)
        send({ type: 'prompt', prompt })
      }
    }}><Icon name="shuffle" size={18}/>New prompt</Button>
    <StrikeBoard match={match} highlight={match.holder}/>
  </>
}

function QuickTurn({ match, send }: Props) {
  const { muted, adultContent } = usePrefs()
  const { players, goal, target } = match.settings
  const last = match.last
  return <>
    <KeepAwake/>
    <p className="eyebrow">{goal === 'points' ? 'First to ' + target : 'Round ' + match.round + ' of ' + target} · Quick Three</p>
    {last && <p className={'wb-last ' + (last.got ? 'got' : 'missed')}>{players[last.player]} {last.got ? 'got it! +1' : 'missed.'}</p>}
    <Ghost id={match.holder % 12}/>
    <h1>Pass the phone to<br/><strong>{players[match.holder]}</strong></h1>
    <p>Your prompt appears when you tap. Name three answers before five seconds run out.</p>
    <Button className="primary" onClick={() => {
      const prompt = drawPrompt(activePacks(match.settings, adultContent))
      if (!prompt) return
      playSound('flip', muted)
      send({ type: 'reveal', prompt })
    }}><Icon name="play"/>Show prompt · {answerSeconds}s</Button>
    <ScoreBoard match={match}/>
  </>
}

function QuickAnswer({ match, send, paused }: Props) {
  const { muted } = usePrefs()
  const end = useCallback(() => navigator.vibrate?.(120), [])
  const { left, fraction, paused: stopped, pause, toggle } = useTimer(answerSeconds, muted, end)
  const blocked = useRef(0)
  useEffect(() => {
    if (paused) pause()
    const hide = () => { if (document.hidden) pause() }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [paused, pause])
  useEffect(() => {
    blocked.current = performance.now() + 300
  }, [])
  function judge(got: boolean) {
    if (performance.now() < blocked.current) return
    blocked.current = Infinity
    playSound(got ? 'turn' : 'hide', muted)
    send({ type: 'judge', got })
  }
  return <div className="wb-answer">
    <KeepAwake/>
    <p className="eyebrow">{match.settings.players[match.holder]}’s turn</p>
    <PromptCard label="Go!" prompt={match.prompt}/>
    <div className={'wb-count' + (left ? '' : ' done')}>
      <svg viewBox="0 0 110 110" aria-hidden="true">
        <circle cx="55" cy="55" r="50" stroke="#ffffff14"/>
        <circle cx="55" cy="55" r="50" stroke="currentColor" pathLength="1" strokeDasharray="1"
          strokeDashoffset={1 - fraction} strokeLinecap="round"/>
      </svg>
      <span role="timer">{left || 'Time!'}</span>
    </div>
    {stopped && left > 0 ? <Button className="primary" disabled={paused} onClick={toggle}><Icon name="play"/>Resume</Button> : <div className="controls">
      <Button className="secondary wb-missed" onClick={() => judge(false)}><Icon name="close"/>Missed</Button>
      <Button className="primary wb-got" onClick={() => judge(true)}><Icon name="check"/>Got it</Button>
    </div>}
  </div>
}

function Results({ match, send, home }: Props) {
  const { muted, adultContent } = usePrefs()
  const bomb = match.settings.mode === 'bomb'
  const { players } = match.settings
  const winner = bombWinner(match)
  const top = leaders(match)
  const title = bomb ? players[winner ?? 0] + ' wins!'
    : top.length === 1 ? players[top[0]!] + ' wins!' : 'It’s a tie!'
  function again() {
    const prompt = bomb ? drawPrompt(activePacks(match.settings, adultContent)) : undefined
    if (bomb && !prompt) return
    playSound('start', muted)
    send({ type: 'start', first: drawFirst(players.length), prompt })
  }
  return <>
    <p className="eyebrow">{bomb ? 'Last one standing' : 'Final scores'}</p>
    <div className="wb-winners">{(bomb ? [winner ?? 0] : top).map(i => <Ghost key={i} id={i % 12}/>)}</div>
    <h1>{title}</h1>
    {!bomb && top.length > 1 && <p>{top.map(i => players[i]).join(' and ')} share the top score.</p>}
    {bomb ? <StrikeBoard match={match} highlight={winner}/> : <ScoreBoard match={match}/>}
    <Button className="primary" onClick={again}><Icon name="loop"/>Play again</Button>
    <Button className="text" onClick={() => send({ type: 'setup' })}>Back to setup</Button>
    <Button className="text" onClick={home}>Choose a game</Button>
  </>
}

export function WordBomb(props: Props) {
  const { match, send } = props
  const { muted, adultContent } = usePrefs()
  switch (match.phase) {
    case 'setup': {
      const { settings } = match
      return <Setup settings={settings} update={settings => send({ type: 'configure', settings })} start={() => {
        const bomb = settings.mode === 'bomb'
        const prompt = bomb ? drawPrompt(activePacks(settings, adultContent)) : undefined
        if (bomb && !prompt) return
        playSound('start', muted)
        send({ type: 'start', first: drawFirst(settings.players.length), prompt })
      }}/>
    }
    case 'ready': return <Ready {...props}/>
    case 'live': return <Live {...props}/>
    case 'boom': return <Boom {...props}/>
    case 'turn': return <QuickTurn {...props}/>
    case 'answer': return <QuickAnswer {...props}/>
    case 'results': return <Results {...props}/>
  }
}
