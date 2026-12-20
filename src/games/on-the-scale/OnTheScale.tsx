import { useEffect, useState, type Dispatch } from 'react'
import { motion } from 'motion/react'
import { spectrumId } from '../../content/prompts/on-the-scale'
import { playSound } from '../../shared/audio/sounds'
import { useWakeLock } from '../../shared/hooks/useWakeLock'
import { usePrefs } from '../../shared/prefs'
import { Ghost } from '../../shared/ui/Background'
import { PassScreen } from '../../shared/ui/PassScreen'
import { Button, Icon } from '../../shared/ui/UI'
import { deal } from './cards'
import { Dial } from './Dial'
import { activePacks, bands, coopCards, isOver, maxCoopScore, rating, turnInfo, winner,
  type Action, type Match, type Side } from './logic'
import { Setup, teamGhosts } from './Setup'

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

const bandName = (points: number) => bands.find(b => b.points === points)?.name ?? 'Miss'

/** Where the match stands: both team scores, or the co-op card count and total. */
function Scores({ match, highlight }: { match: Match; highlight?: number }) {
  const { settings, scores } = match
  if (settings.mode === 'coop') return <p className="sk-coop-score">
    Card {Math.min(match.rounds.length + (match.phase === 'reveal' ? 0 : 1), coopCards)} of {coopCards}
    <span>·</span><b>{scores[0]}</b> {scores[0] === 1 ? 'point' : 'points'}
  </p>
  return <div className="sk-scores">
    {settings.teams.map((team, i) => <div key={i} aria-current={i === highlight || undefined}>
      <Ghost id={teamGhosts[i]!}/><span>{team.name}</span><b>{scores[i]}</b>
    </div>)}
    <p className="note">{settings.goal === 'points' ? 'First to ' + settings.target
      : 'Round ' + Math.min(Math.floor(match.turn / 2) + 1, settings.target) + ' of ' + settings.target}</p>
  </div>
}

function eyebrow(match: Match) {
  const { team, number } = turnInfo(match)
  return match.settings.mode === 'coop' ? 'Card ' + number + ' of ' + coopCards
    : match.settings.teams[team]!.name + ' · Turn ' + number
}

function Clue({ match, send, paused }: Props) {
  const { muted, adultContent } = usePrefs()
  const { team, giver } = turnInfo(match)
  const coop = match.settings.mode === 'coop'
  const ghost = coop ? match.settings.players.indexOf(giver) % 12 : teamGhosts[team]!
  return <>
    <KeepAwake/>
    {/* Remount on a new card or a pause so the card always starts closed. */}
    <PassScreen key={spectrumId(match.card) + '-' + match.turn + (paused ? '-paused' : '')}
      eyebrow={eyebrow(match)} player={giver} ghost={ghost} doneLabel="I have my clue"
      secret={() => <>
        <Dial card={match.card} target={match.target}/>
        <span className="sk-hint">Think of one thing that sits on the <em>gold</em>.</span>
      </>}
      done={() => {
        playSound('turn', muted)
        send({ type: 'clued' })
      }}/>
    <p className="note sk-under">Only {giver} looks. Then say your clue out loud, once.</p>
    <Button className="text" onClick={() => {
      const next = deal(activePacks(match.settings, adultContent), Math.random, match.card)
      if (!next) return
      playSound('flip', muted)
      send({ type: 'swap', ...next })
    }}><Icon name="shuffle" size={18}/>New card</Button>
  </>
}

function Guess({ match, send }: Props) {
  const { muted } = usePrefs()
  const [needle, setNeedle] = useState(50)
  const { team, giver } = turnInfo(match)
  const coop = match.settings.mode === 'coop'
  const guessers = coop ? 'Everyone except ' + giver : 'Everyone on ' + match.settings.teams[team]!.name + ' except ' + giver
  return <>
    <KeepAwake/>
    <p className="eyebrow">{eyebrow(match)}</p>
    <h1>Where does <strong>{giver}</strong>’s clue go?</h1>
    <p>{guessers}: talk it out and drag the needle.</p>
    <Dial card={match.card} needle={needle} onNeedle={setNeedle}/>
    <Button className="primary" onClick={() => {
      playSound('vote', muted)
      navigator.vibrate?.(25)
      send({ type: 'lock', needle })
    }}><Icon name="lock"/>Lock it in</Button>
    <Scores match={match} highlight={coop ? undefined : team}/>
  </>
}

function Call({ match, send }: Props) {
  const { muted } = usePrefs()
  const { team } = turnInfo(match)
  const other = match.settings.teams[1 - team]!.name
  const [left, right] = match.card
  function call(side: Side | null) {
    playSound(side ? 'vote' : 'tap', muted)
    send({ type: 'call', side })
  }
  return <>
    <p className="eyebrow">Bonus call</p>
    <h1><strong>{other}</strong>: left or right?</h1>
    <p>Is the hidden target left or right of the needle? A correct call is worth 1 point.</p>
    <Dial card={match.card} needle={match.needle}/>
    <div className="controls sk-calls">
      <Button className="secondary" onClick={() => call('left')}><Icon name="arrow"/>Left<small>toward {left}</small></Button>
      <Button className="secondary" onClick={() => call('right')}>Right<Icon name="arrow"/><small>toward {right}</small></Button>
    </div>
    <Button className="text" onClick={() => call(null)}>No call</Button>
  </>
}

function Reveal({ match, send }: Props) {
  const { muted, adultContent } = usePrefs()
  const round = match.rounds[match.rounds.length - 1]!
  const teams = match.settings.mode === 'teams'
  const over = isOver(match)
  const other = teams ? match.settings.teams[1 - round.team]!.name : ''
  useEffect(() => {
    playSound('suspense', muted)
    const timer = window.setTimeout(() => {
      playSound(round.points === 4 ? 'crew' : round.points ? 'turn' : 'hide', muted)
      if (round.points === 4) navigator.vibrate?.([40, 60, 40])
    }, 900)
    return () => window.clearTimeout(timer)
  // Play once when the reveal opens.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  function next() {
    if (over) {
      playSound('crew', muted)
      send({ type: 'next' })
      return
    }
    const dealt = deal(activePacks(match.settings, adultContent), Math.random, match.card)
    if (!dealt) return
    playSound('tap', muted)
    send({ type: 'next', ...dealt })
  }
  return <>
    <p className="eyebrow">{teams ? match.settings.teams[round.team]!.name : 'Card ' + match.rounds.length + ' of ' + coopCards} · {round.giver}’s clue</p>
    <Dial card={round.card} target={round.target} needle={round.needle} grow/>
    <motion.div className={'sk-points p' + round.points} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: .85, type: 'spring', stiffness: 420, damping: 16 }} role="status">
      <b>+{round.points}</b><span>{bandName(round.points)}</span>
    </motion.div>
    {teams && match.settings.bonus && <motion.p className="sk-bonus" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
      {round.call === null ? other + ' made no call.'
        : other + ' called ' + round.call + (round.bonus ? ': +1 bonus!' : ': no bonus.')}
    </motion.p>}
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
      <Scores match={match} highlight={teams ? round.team : undefined}/>
    </motion.div>
    <Button className="primary" onClick={next}>{over ? 'See results' : 'Next clue'} <Icon name="arrow"/></Button>
  </>
}

function History({ match }: { match: Match }) {
  const teams = match.settings.mode === 'teams'
  return <ol className="sk-history">
    {match.rounds.map((r, i) => <li key={i}>
      {teams && <Ghost id={teamGhosts[r.team]!}/>}
      <span>{r.card[0]} ↔ {r.card[1]}
        <small>{r.giver}{r.bonus ? ' · ' + match.settings.teams[1 - r.team]!.name + ' +1 bonus' : ''}</small></span>
      <b>{r.points}</b>
    </li>)}
  </ol>
}

function Results({ match, send, home }: Props) {
  const { muted, adultContent } = usePrefs()
  const teams = match.settings.mode === 'teams'
  const total = match.scores[0]
  const grade = rating(total)
  const win = winner(match)
  function again() {
    const dealt = deal(activePacks(match.settings, adultContent))
    if (!dealt) return
    playSound('start', muted)
    send({ type: 'start', ...dealt })
  }
  return <>
    <p className="eyebrow">{teams ? 'Final score' : 'Co-op total'}</p>
    {teams ? <>
      <div className="sk-winners">{(win === undefined ? [0, 1] : [win]).map(i => <Ghost key={i} id={teamGhosts[i]!}/>)}</div>
      <h1>{win === undefined ? 'It’s a draw!' : match.settings.teams[win]!.name + ' wins!'}</h1>
      <Scores match={match}/>
    </> : <>
      <div className="sk-total"><b>{total}</b><span>/ {maxCoopScore}</span></div>
      <h1>{grade.title}</h1>
      <p>{grade.line}</p>
    </>}
    <History match={match}/>
    <Button className="primary" onClick={again}><Icon name="loop"/>Play again</Button>
    <Button className="text" onClick={() => send({ type: 'setup' })}>Back to setup</Button>
    <Button className="text" onClick={home}>Choose a game</Button>
  </>
}

export function OnTheScale(props: Props) {
  const { match, send } = props
  const { muted, adultContent } = usePrefs()
  switch (match.phase) {
    case 'setup': {
      const { settings } = match
      return <Setup settings={settings} update={settings => send({ type: 'configure', settings })} start={() => {
        const dealt = deal(activePacks(settings, adultContent))
        if (!dealt) return
        playSound('start', muted)
        send({ type: 'start', ...dealt })
      }}/>
    }
    case 'clue': return <Clue {...props}/>
    case 'guess': return <Guess {...props}/>
    case 'call': return <Call {...props}/>
    case 'reveal': return <Reveal {...props}/>
    case 'results': return <Results {...props}/>
  }
}
