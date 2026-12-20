import { useEffect, useRef, useState, type Dispatch } from 'react'
import { motion } from 'motion/react'
import { playSound } from '../../shared/audio/sounds'
import { useWakeLock } from '../../shared/hooks/useWakeLock'
import { usePrefs } from '../../shared/prefs'
import { Ghost } from '../../shared/ui/Background'
import { Button, Icon } from '../../shared/ui/UI'
import { MeldMark } from './Art'
import { playCount, playMatch, playMiss } from './audio'
import { activePacks, awards, chainSteps, currentTurn, drawOrder, hasChain, lastWords, maxAttempts, pairStats, playerTotals,
  pointsFor, turnPoints, type Action, type Match, type Settings, type Turn } from './logic'
import { drawStarter } from './prompts'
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

const pairName = (match: Match, turn: Pick<Turn, 'a' | 'b'>) =>
  match.settings.players[turn.a] + ' & ' + match.settings.players[turn.b]

function Pair({ turn }: { turn: Turn }) {
  return <div className="mm-pair" aria-hidden="true">
    <Ghost id={turn.a % 12}/><MeldMark/><Ghost id={turn.b % 12}/>
  </div>
}

/** Draws the next starter word, or '' when starter words are off or no pack is left. */
function useStarter() {
  const { adultContent } = usePrefs()
  return (settings: Settings, avoid?: string) =>
    settings.starter ? drawStarter(activePacks(settings, adultContent), Math.random, avoid) ?? '' : ''
}

function Chain({ turn }: { turn: Turn }) {
  const steps = chainSteps(turn)
  return <ol className={'mm-chain' + (turn.matched ? ' matched' : '')} aria-label="Word chain">
    {steps.map((step, i) => <li key={i} className={i === 0 && turn.starter ? 'start' : ''}>{step}</li>)}
  </ol>
}

function Tries({ used }: { used: number }) {
  return <span className="mm-tries" role="img" aria-label={used + ' of ' + maxAttempts + ' tries used'}>
    {Array.from({ length: maxAttempts }, (_, i) => <i key={i} className={i < used ? 'on' : ''}/>)}
  </span>
}

function Ready({ match, send }: Props) {
  const { muted } = usePrefs()
  const turn = currentTurn(match)!
  const tries = turn.attempts.length
  const words = lastWords(turn)
  const typed = words && (words[0] || words[1])
  const round = match.settings.pairing === 'rounds' || match.turns.some(t => t.round > 1) ? ' · Round ' + turn.round : ''
  return <>
    <KeepAwake/>
    <p className="eyebrow">Pair {match.current + 1} of {match.turns.length}{round}</p>
    <Pair turn={turn}/>
    <h1><strong>{pairName(match, turn)}</strong></h1>
    <div className="mm-card">
      {tries === 0 ? turn.starter ? <>
        <p className="eyebrow">Starter word</p>
        <motion.h2 key={turn.starter} initial={{ scale: .9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{turn.starter}</motion.h2>
        <p>On “Say it!”, both say the first word this brings to mind.</p>
      </> : <>
        <p className="eyebrow">First try</p>
        <h2>Say any word</h2>
        <p>Anything at all. Don’t plan it together!</p>
      </> : <>
        <p className="eyebrow">Try {tries + 1} of {maxAttempts}</p>
        <h2>{typed ? <>{words[0] || '?'} <span>+</span> {words[1] || '?'}</> : 'Link your two words'}</h2>
        <p>Think of one word that connects the two words you just said.</p>
      </>}
    </div>
    {hasChain(turn) && <Chain turn={turn}/>}
    <Button className="primary mm-go" onClick={() => {
      playSound('tap', muted)
      send({ type: 'go' })
    }}><Icon name="play"/>Ready · 3, 2, 1</Button>
    {tries > 0 && <Tries used={tries}/>}
  </>
}

/** Milliseconds between countdown beats. */
const countBeat = 850

/** 3 → 2 → 1 → "Say it!", with a beep and a buzz on each beat. Remounts from 3 after a pause. */
function Count({ done }: { done: () => void }) {
  const { muted } = usePrefs()
  const [step, setStep] = useState(3)
  // Read the latest callback and mute state without restarting the count.
  const latest = useRef({ done, muted })
  useEffect(() => {
    latest.current = { done, muted }
  })
  useEffect(() => {
    const beep = (n: number) => {
      playCount(n, latest.current.muted)
      navigator.vibrate?.(n ? 60 : 220)
    }
    beep(3)
    const timers = [2, 1, 0].map((n, i) => window.setTimeout(() => {
      setStep(n)
      beep(n)
    }, countBeat * (i + 1)))
    timers.push(window.setTimeout(() => latest.current.done(), countBeat * 3 + 1300))
    return () => timers.forEach(clearTimeout)
  }, [])
  return <div className={'mm-count' + (step ? '' : ' go')} role="timer" aria-live="assertive">
    <motion.span key={step} initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 18 }}>{step || 'Say it!'}</motion.span>
  </div>
}

function Counting({ match, send, paused }: Props) {
  const turn = currentTurn(match)!
  return <div className="mm-counting">
    <KeepAwake/>
    <p className="eyebrow">{pairName(match, turn)} · Try {turn.attempts.length + 1}</p>
    {paused ? <p className="note">Paused. The count starts over when you come back.</p>
      : <Count done={() => send({ type: 'said' })}/>}
    <p className="note">Both say your word on “Say it!”</p>
  </div>
}

function Judge({ match, send }: Props) {
  const { muted } = usePrefs()
  const turn = currentTurn(match)!
  const { players } = match.settings
  const [words, setWords] = useState<[string, string]>(['', ''])
  const blocked = useRef(0)
  useEffect(() => {
    blocked.current = performance.now() + 350
  }, [])
  const tries = turn.attempts.length + 1
  const last = tries >= maxAttempts
  function judge(matched: boolean) {
    if (performance.now() < blocked.current) return
    blocked.current = Infinity
    if (matched) {
      playMatch(muted)
      navigator.vibrate?.([40, 60, 40, 60, 160])
    } else if (last) playMiss(muted)
    else playSound('flip', muted)
    send({ type: 'judge', matched, words })
  }
  return <div className="mm-judge">
    <p className="eyebrow">Try {tries} of {maxAttempts}</p>
    <h1>Same word?</h1>
    <div className="mm-words">
      {([turn.a, turn.b] as const).map((p, i) => <label key={i} className="player">
        <Ghost id={p % 12}/>
        <input aria-label={'What ' + players[p] + ' said (optional)'} autoComplete="off" autoCapitalize="off" maxLength={40}
          placeholder={players[p] + ' said… (optional)'} value={words[i]}
          onChange={e => setWords(w => i ? [w[0], e.target.value] : [e.target.value, w[1]])}/>
      </label>)}
    </div>
    <p className="note">Typing is optional. It builds your word chain for the recap.</p>
    <div className="controls">
      <Button className="secondary mm-again" onClick={() => judge(false)}>
        {last ? <><Icon name="close"/>Out of tries</> : <><Icon name="loop"/>Try again</>}
      </Button>
      <Button className="primary mm-matched" onClick={() => judge(true)}><Icon name="check"/>Matched!</Button>
    </div>
    {!last && <Button className="text" onClick={() => {
      playMiss(muted)
      send({ type: 'giveUp', words })
    }}>Give up on this pair</Button>}
  </div>
}

function Scored({ match, send }: Props) {
  const { muted } = usePrefs()
  const starter = useStarter()
  const turn = currentTurn(match)!
  const tries = turn.attempts.length
  const points = turnPoints(turn)
  const next = match.turns[match.current + 1]
  return <>
    {turn.matched ? <motion.div className="mm-burst" initial={{ scale: .3, rotate: -12 }} animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 13 }}>
      <MeldMark/><span>Same word!</span>
    </motion.div> : <Pair turn={turn}/>}
    <h1>{turn.matched ? <><strong>{pairName(match, turn)}</strong> matched!</> : <>No match for <strong>{pairName(match, turn)}</strong></>}</h1>
    <p>{turn.matched ? 'In ' + tries + (tries === 1 ? ' try. Same brain!' : ' tries.') : tries ? 'Gave up after ' + tries + (tries === 1 ? ' try.' : ' tries.') : 'Skipped.'}</p>
    <p className={'mm-points' + (points ? '' : ' none')}>+{points} {points === 1 ? 'point' : 'points'}</p>
    {hasChain(turn) && <Chain turn={turn}/>}
    <Button className="primary" onClick={() => {
      playSound(next ? 'turn' : 'crew', muted)
      send({ type: 'next', starter: next ? starter(match.settings, turn.starter) : undefined })
    }}>{next ? <>Next: {pairName(match, next)} <Icon name="arrow"/></> : <>See the results <Icon name="arrow"/></>}</Button>
    <Leaderboard match={match} compact/>
  </>
}

function Leaderboard({ match, compact = false }: { match: Match; compact?: boolean }) {
  const stats = pairStats(match)
  const totals = playerTotals(match)
  const { players } = match.settings
  const ranked = players.map((name, i) => ({ name, i, total: totals[i] ?? 0 })).sort((x, y) => y.total - x.total || x.i - y.i)
  const fmt = (n: number) => Number.isInteger(n) ? String(n) : n.toFixed(1)
  return <div className="mm-boards">
    <section>
      <h2>Players</h2>
      <ul className="mm-board">
        {ranked.map(({ name, i, total }) => <li key={i}><Ghost id={i % 12}/><span className="name">{name}</span><b>{total}</b></li>)}
      </ul>
    </section>
    {!compact && stats.length > 0 && <section>
      <h2>Pairs</h2>
      <table className="mm-table">
        <thead><tr><th>Pair</th><th>Best</th><th>Avg</th></tr></thead>
        <tbody>{stats.map(s => <tr key={s.a + '-' + s.b}>
          <td>{players[s.a]} & {players[s.b]}</td><td>{s.best}</td><td>{fmt(s.average)}</td>
        </tr>)}</tbody>
      </table>
    </section>}
  </div>
}

function Results({ match, send, home }: Props) {
  const { muted } = usePrefs()
  const starter = useStarter()
  const { players } = match.settings
  const titles = awards(match)
  const chains = match.turns.filter(t => t.done && hasChain(t))
  return <>
    <p className="eyebrow">Final scores</p>
    <MeldMark className="mm-results-mark"/>
    <h1>Mind-reading results</h1>
    {titles.length > 0 ? <ul className="mm-awards">
      {titles.map(award => <motion.li key={award.id} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <span className="emoji" aria-hidden="true">{award.emoji}</span>
        <div><b>{award.title}</b><span>{award.players.map(i => players[i]).join(' & ')}</span><small>{award.detail}</small></div>
      </motion.li>)}
    </ul> : <p>Nobody synced up this time. Rematch?</p>}
    <Leaderboard match={match}/>
    {chains.length > 0 && <section className="mm-recap">
      <h2>Word chains</h2>
      {chains.map((turn, i) => <div key={i} className="mm-recap-item">
        <p>{pairName(match, turn)} · {turn.matched ? '+' + pointsFor(turn.attempts.length) : 'no match'}</p>
        <Chain turn={turn}/>
      </div>)}
    </section>}
    <Button className="primary" onClick={() => {
      playSound('start', muted)
      send({ type: 'start', order: drawOrder(players.length), starter: starter(match.settings) })
    }}><Icon name="loop"/>Play again</Button>
    <Button className="text" onClick={() => send({ type: 'setup' })}>Back to setup</Button>
    <Button className="text" onClick={home}>Choose a game</Button>
  </>
}

export function MindMeld(props: Props) {
  const { match, send } = props
  const { muted } = usePrefs()
  const starter = useStarter()
  switch (match.phase) {
    case 'setup': {
      const { settings } = match
      return <Setup settings={settings} update={settings => send({ type: 'configure', settings })} start={() => {
        playSound('start', muted)
        send({ type: 'start', order: drawOrder(settings.players.length), starter: starter(settings) })
      }}/>
    }
    case 'ready': return <Ready {...props}/>
    case 'count': return <Counting {...props}/>
    case 'judge': return <Judge {...props}/>
    case 'scored': return <Scored {...props}/>
    case 'results': return <Results {...props}/>
  }
}
