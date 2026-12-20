import { useCallback, useEffect, useRef, useState, type Dispatch } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import { playSound } from '../../shared/audio/sounds'
import { useTimer } from '../../shared/hooks/useTimer'
import { lockLandscape, requestTiltPermission, unlockOrientation, useTilt, type TiltPermission } from '../../shared/hooks/useTilt'
import { useWakeLock } from '../../shared/hooks/useWakeLock'
import { usePrefs } from '../../shared/prefs'
import { AdultToggle } from '../../shared/ui/AdultToggle'
import { Ghost, Spark } from '../../shared/ui/Background'
import { Button, Icon } from '../../shared/ui/UI'
import { ForeheadArt } from './Art'
import { buildDeck, deckPacks, type DeckPack } from './deck'
import { durations, ranking, roundOptions, settingsError, soloLimits, teamLimits,
  type Action, type ForeheadSettings, type Mark, type Match, type Team, type View, view } from './logic'

interface Props {
  match: Match
  send: Dispatch<Action>
  muted: boolean
  exiting: boolean
  home: () => void
}

function vibrate(pattern: number | number[]) {
  try {
    if ('vibrate' in navigator) navigator.vibrate(pattern)
  } catch { /* Vibration is optional. */ }
}

const plural = (n: number, word: string) => n + ' ' + word + (Math.abs(n) === 1 ? '' : 's')

function nextPlayerName(taken: string[]) {
  const names = taken.map(n => n.trim().toLowerCase())
  let number = 1
  while (names.includes('player ' + number)) number++
  return 'Player ' + number
}

function NameRow({ label, value, ghost, removable, change, remove }: {
  label: string; value: string; ghost?: number; removable: boolean; change: (value: string) => void; remove: () => void
}) {
  return <div className="player">
    {ghost === undefined ? null : <Ghost id={ghost % 12}/>}
    <input aria-label={label} value={value} maxLength={24} placeholder={label} autoComplete="off"
      onFocus={e => e.currentTarget.select()} onChange={e => change(e.target.value)}/>
    <Button className="icon" disabled={!removable} aria-label={'Remove ' + (value || label)} onClick={remove}>
      <Icon name="close" size={17}/>
    </Button>
  </div>
}

function TeamEditor({ index, team, nextName, change }: {
  index: number; team: Team; nextName: string; change: (team: Team) => void
}) {
  const label = 'Team ' + (index + 1)
  const { players } = team
  return <section className="panel fg-team" aria-label={label}>
    <div className="player team-name">
      <Ghost id={index + 1}/>
      <input aria-label={label + ' name'} value={team.name} maxLength={24} placeholder={label}
        onFocus={e => e.currentTarget.select()} onChange={e => change({ ...team, name: e.target.value })}/>
      <Icon name="edit" size={17}/>
    </div>
    {players.map((player, i) => <NameRow key={i} label={label + ' player ' + (i + 1)} value={player}
      removable={players.length > teamLimits[0]}
      change={value => change({ ...team, players: players.map((p, j) => i === j ? value : p) })}
      remove={() => change({ ...team, players: players.filter((_, j) => i !== j) })}/>)}
    <Button className="add" disabled={players.length >= teamLimits[1]}
      onClick={() => change({ ...team, players: [...players, nextName] })}><Icon name="plus"/>Add player</Button>
  </section>
}

function Setup({ settings, packs, update, start }: {
  settings: ForeheadSettings; packs: DeckPack[]; update: (s: ForeheadSettings) => void; start: () => void
}) {
  const error = settingsError(settings, packs.map(p => p.id))
  const selected = settings.packs
  const count = packs.reduce((sum, p) => sum + (selected.includes(p.id) ? p.cards.length : 0), 0)
  const teams = settings.mode === 'teams'
  const { players } = settings
  function chips(source: DeckPack['source']) {
    return <div className="chips">
      {packs.filter(p => p.source === source).map(pack => {
        const active = selected.includes(pack.id)
        return <Button key={pack.id} className="chip" aria-pressed={active} onClick={() => update({
          ...settings, packs: active ? selected.filter(id => id !== pack.id) : [...selected, pack.id],
        })}>
          <span aria-hidden="true">{pack.emoji}</span>{pack.name}{active && <Icon name="check" size={16}/>}
        </Button>
      })}
    </div>
  }
  return <div className="fg-setup">
    <div className="hero">
      <div><h1>Forehead Guess <Spark/></h1><p>Phone on your forehead. Your barkada shouts clues.</p></div>
      <div className="fg-hero-art"><ForeheadArt/></div>
    </div>
    <section className="panel fg-mode">
      <div className="setting">
        <span className="label" id="fg-mode"><Icon name="users"/>Play as</span>
        <div className="segments" role="group" aria-labelledby="fg-mode">
          <Button aria-pressed={teams} onClick={() => update({ ...settings, mode: 'teams' })}>Two teams</Button>
          <Button aria-pressed={!teams} onClick={() => update({ ...settings, mode: 'solo' })}>Free-for-all</Button>
        </div>
      </div>
    </section>
    {teams ? <div className="team-grid">
      {settings.teams.map((team, i) => <TeamEditor key={i} index={i} team={team}
        nextName={nextPlayerName(settings.teams.flatMap(t => t.players))} change={value => {
          const next: [Team, Team] = [...settings.teams]
          next[i] = value
          update({ ...settings, teams: next })
        }}/>)}
    </div> : <section className="panel players fg-roster">
      <div className="row">
        <h2><Icon name="users" size={24}/>Players</h2>
        <span className="counter">{players.length} / {soloLimits[1]}</span>
      </div>
      <div className="roster">
        {players.map((name, i) => <NameRow key={i} label={'Player ' + (i + 1) + ' name'} value={name} ghost={i}
          removable={players.length > soloLimits[0]}
          change={value => update({ ...settings, players: players.map((p, j) => i === j ? value : p) })}
          remove={() => update({ ...settings, players: players.filter((_, j) => i !== j) })}/>)}
      </div>
      <Button className="add" disabled={players.length >= soloLimits[1]}
        onClick={() => update({ ...settings, players: [...players, nextPlayerName(players)] })}><Icon name="plus"/>Add player</Button>
    </section>}
    <section className="panel fg-options">
      <div className="fg-settings">
        <div className="setting">
          <span className="label" id="fg-seconds"><Icon name="clock"/>Turn length</span>
          <div className="segments" role="group" aria-labelledby="fg-seconds">
            {durations.map(seconds => <Button key={seconds} aria-pressed={settings.seconds === seconds}
              onClick={() => update({ ...settings, seconds })}>{seconds}s</Button>)}
          </div>
        </div>
        <div className="setting">
          <span className="label" id="fg-rounds"><Icon name="loop"/>Rounds</span>
          <div className="segments" role="group" aria-labelledby="fg-rounds">
            {roundOptions.map(rounds => <Button key={rounds} aria-pressed={settings.rounds === rounds}
              onClick={() => update({ ...settings, rounds })}>{rounds}</Button>)}
          </div>
        </div>
        <AdultToggle/>
      </div>
      <p className="note">{teams ? 'Teams take turns. Guessers rotate in the order above.' : 'Everyone guesses once per round and scores alone.'}</p>
      <div className="row"><h2><Icon name="grids"/>Decks</h2><p className="note">{count} cards</p></div>
      <h3>Forehead Guess packs</h3>
      {chips('forehead')}
      <h3>Word bank</h3>
      {chips('bank')}
    </section>
    <div className="launch">
      {error && <p className="error" role="alert">{error}</p>}
      <Button className="primary" onClick={start} disabled={!!error}><Icon name="play"/>Start Game</Button>
    </div>
  </div>
}

function Scores({ v, final = false }: { v: View; final?: boolean }) {
  if (v.mode === 'teams') return <div className="fg-scores">
    {v.standings.map(s => <div key={s.name}><Ghost id={s.ghost}/>{s.name}<b>{s.score}</b></div>)}
  </div>
  const { sorted } = ranking(v.standings)
  const top = sorted[0]?.score
  return <ol className="fg-board" aria-label="Scoreboard">
    {(final ? sorted : v.standings).map(s => <li key={s.name} className={final && s.score === top ? 'top' : undefined}>
      <Ghost id={s.ghost % 12}/><span>{s.name}</span><b>{s.score}</b>
    </li>)}
  </ol>
}

function TiltHint({ permission }: { permission: TiltPermission }) {
  if (permission === 'denied') return <p className="note">Motion access is off, so tap the screen instead: right for Correct, left for Pass.</p>
  if (permission === 'unsupported') return <p className="note">This device can’t sense tilt. Tap right for Correct, left for Pass.</p>
  return null
}

function Ready({ v, send, muted }: { v: View; send: Dispatch<Action>; muted: boolean }) {
  const { permission } = useTilt({ enabled: false, onTilt: () => {} })
  function begin() {
    // iOS only shows the motion prompt from inside a tap, before anything async.
    void requestTiltPermission()
    lockLandscape()
    playSound('turn', muted)
    send({ type: 'play' })
  }
  return <>
    <p className="eyebrow">Round {v.round} of {v.rounds}{v.mode === 'teams' ? ' · ' + v.side : ''}</p>
    <Ghost id={v.sideGhost % 12}/>
    <h1>{v.guesser} guesses</h1>
    <p>{v.clueGivers.join(', ')} {v.clueGivers.length === 1 ? 'gives' : 'give'} the clues. {v.guesser}: hold the phone sideways on your forehead, screen facing out.</p>
    <div className="fg-howto" aria-label="Controls">
      <div className="correct"><b>Tilt down</b>Correct</div>
      <div className="pass"><b>Tilt up</b>Pass</div>
    </div>
    <TiltHint permission={permission}/>
    <Scores v={v}/>
    <Button className="primary" onClick={begin}><Icon name="play"/>Start turn · {v.settings.seconds}s</Button>
  </>
}

function LeadIn({ done, muted, holding }: { done: () => void; muted: boolean; holding: boolean }) {
  const [count, setCount] = useState(3)
  useEffect(() => {
    if (holding) return
    playSound('tick', muted)
    vibrate(60)
    const timer = window.setTimeout(() => {
      if (count > 1) setCount(count - 1)
      else {
        playSound('start', muted)
        vibrate([120, 60, 120])
        done()
      }
    }, 1000)
    return () => clearTimeout(timer)
  }, [count, holding, muted, done])
  return <div className="fg-lead">
    <p>Phone up on your forehead!</p>
    <motion.b key={count} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} aria-live="assertive">{count}</motion.b>
    <p className="fg-rotate">Turn the phone sideways</p>
  </div>
}

interface Flash { mark: Mark; id: number }

function Live({ v, send, muted, exiting }: { v: View; send: Dispatch<Action>; muted: boolean; exiting: boolean }) {
  const end = useCallback(() => {
    vibrate(400)
    send({ type: 'end' })
  }, [send])
  const { left, fraction, paused, toggle, pause, expired } = useTimer(v.settings.seconds, muted, end)
  const [flash, setFlash] = useState<Flash>()
  const blocked = useRef(0)
  useEffect(() => {
    if (exiting) pause()
    function conceal() {
      if (document.hidden) pause()
    }
    document.addEventListener('visibilitychange', conceal)
    return () => document.removeEventListener('visibilitychange', conceal)
  }, [exiting, pause])
  function mark(value: Mark) {
    if (paused || exiting || expired() || Date.now() < blocked.current) return
    blocked.current = Date.now() + 350
    playSound(value === 'correct' ? 'turn' : 'hide', muted)
    vibrate(value === 'correct' ? 80 : [40, 40, 40])
    setFlash(f => ({ mark: value, id: (f?.id ?? 0) + 1 }))
    send({ type: 'mark', mark: value })
  }
  const tilt = useTilt({ enabled: !paused && !exiting, onTilt: direction => mark(direction === 'down' ? 'correct' : 'pass') })
  const hidden = paused || exiting || !left
  return <>
    <div className="fg-bar">
      <Button className="sound" aria-label={paused ? 'Resume turn' : 'Pause turn'} disabled={!left} onClick={toggle}>
        <Icon name={paused ? 'play' : 'pause'}/>
      </Button>
      <div className={left <= 10 ? 'fg-clock danger' : 'fg-clock'}>
        <span role="timer">{left}s</span><div><i style={{ transform: 'scaleX(' + fraction + ')' }}/></div>
      </div>
      <b className="fg-points">{v.correct} ✓</b>
    </div>
    {!paused && <div className="fg-card" aria-live="polite">
      {hidden ? <h1>{left ? 'Paused' : 'Time’s up!'}</h1>
        : <motion.h1 key={v.card + '-' + v.cards.length} initial={{ scale: .9, opacity: .4 }} animate={{ scale: 1, opacity: 1 }}>{v.card}</motion.h1>}
      {!hidden && !tilt.live && <p>{tilt.permission === 'denied' ? 'Motion access is off: tap the sides'
        : tilt.permission === 'unsupported' ? 'No tilt sensor: tap the sides' : 'Tilt not detected yet: tap the sides'}</p>}
    </div>}
    {paused ? <div className="fg-paused">
      <h1>Paused</h1>
      <p>Card hidden. {plural(v.cards.length, 'card')} played so far.</p>
      <Button className="primary" onClick={toggle}><Icon name="play"/>Resume</Button>
      <Button className="secondary" disabled={!v.cards.length} onClick={() => { if (!expired()) send({ type: 'undo' }) }}>Undo last card</Button>
      <Button className="text" onClick={() => send({ type: 'end' })}>End turn early</Button>
    </div> : <div className="fg-zones">
      <Button className="fg-zone pass" disabled={hidden} onClick={() => mark('pass')}>
        <Icon name="arrow" size={28}/><span>Pass</span><small>tilt up</small>
      </Button>
      <Button className="fg-zone correct" disabled={hidden} onClick={() => mark('correct')}>
        <Icon name="check" size={30}/><span>Correct</span><small>tilt down</small>
      </Button>
    </div>}
    {flash && <motion.div key={flash.id} className={'fg-flash ' + flash.mark} aria-hidden="true"
      initial={{ opacity: .85 }} animate={{ opacity: 0 }} transition={{ duration: .45 }}/>}
  </>
}

/** The landscape play surface. Rendered over the whole app so nothing else can be tapped by accident. */
function Turn({ v, send, muted, exiting }: { v: View; send: Dispatch<Action>; muted: boolean; exiting: boolean }) {
  const [counting, setCounting] = useState(true)
  const go = useCallback(() => setCounting(false), [])
  useWakeLock()
  useEffect(() => {
    lockLandscape()
    document.body.classList.add('fg-playing')
    return () => {
      document.body.classList.remove('fg-playing')
      unlockOrientation()
    }
  }, [])
  return createPortal(<div className="fg-turn" role="region" aria-label={v.guesser + '’s turn'}>
    {counting ? <LeadIn done={go} muted={muted} holding={exiting}/> : <Live v={v} send={send} muted={muted} exiting={exiting}/>}
  </div>, document.body)
}

function Recap({ v, send, muted }: { v: View; send: Dispatch<Action>; muted: boolean }) {
  const correct = v.cards.filter(c => c.mark === 'correct')
  const passed = v.cards.filter(c => c.mark === 'pass')
  return <>
    <p className="eyebrow">Round {v.round} · Time’s up</p>
    <h1>{v.mode === 'teams' ? v.side : v.guesser}</h1>
    <div className="answer"><b>+{plural(v.correct, 'point')}</b>{v.guesser} got {v.correct} of {v.cards.length}</div>
    <div className="fg-recap">
      <section className="correct">
        <h2><Icon name="check"/>Correct · {correct.length}</h2>
        {correct.length ? <ul>{correct.map((c, i) => <li key={i}>{c.card}</li>)}</ul> : <p>None this time</p>}
      </section>
      <section className="pass">
        <h2><Icon name="arrow"/>Passed · {passed.length}</h2>
        {passed.length ? <ul>{passed.map((c, i) => <li key={i}>{c.card}</li>)}</ul> : <p>No passes</p>}
      </section>
    </div>
    <Scores v={v}/>
    <Button className="primary" onClick={() => {
      playSound(v.last ? 'crew' : 'tap', muted)
      send({ type: 'next' })
    }}>{v.last ? 'See final scores' : 'Next turn'}<Icon name="arrow"/></Button>
  </>
}

function Results({ v, again, send, home }: { v: View; again: () => void; send: Dispatch<Action>; home: () => void }) {
  const { winners } = ranking(v.standings)
  const tied = winners.length > 1
  return <>
    <p className="eyebrow">Final scores</p>
    <h1>{tied ? (v.mode === 'teams' ? 'It’s a tie!' : 'Shared win: ' + winners.map(w => w.name).join(' & ')) : winners[0]!.name + ' wins!'}</h1>
    <Scores v={v} final/>
    <Button className="primary" onClick={again}><Icon name="loop"/>Play again</Button>
    <Button className="text" onClick={() => send({ type: 'setup' })}>Back to setup</Button>
    <Button className="text" onClick={home}>Choose a game</Button>
  </>
}

export function ForeheadGuess({ match, send, muted, exiting, home }: Props) {
  const { adultContent } = usePrefs()
  const v = view(match)
  const packs = deckPacks(adultContent)
  function start() {
    if (settingsError(v.settings, packs.map(p => p.id))) return
    playSound('start', muted)
    send({ type: 'start', deck: buildDeck(v.settings, adultContent) })
  }
  switch (v.phase) {
    case 'setup':
      return <Setup settings={v.settings} packs={packs} update={settings => send({ type: 'configure', settings })} start={start}/>
    case 'ready':
      return <Ready v={v} send={send} muted={muted}/>
    case 'playing':
      return <>
        <p className="eyebrow">{v.guesser} is guessing</p>
        <h1>Phone on the forehead!</h1>
        <Turn v={v} send={send} muted={muted} exiting={exiting}/>
      </>
    case 'recap':
      return <Recap v={v} send={send} muted={muted}/>
    case 'results':
      return <Results v={v} again={start} send={send} home={home}/>
  }
}

export function ForeheadGuessRules() {
  return <ol className="guide">
    <li><b>Pick a guesser.</b> Play as two teams of 2–6, or free-for-all with 3–12 players. Guessers rotate every turn.</li>
    <li><b>Phone on your noo.</b> Tap Start turn, then hold the phone sideways on your forehead with the screen facing everyone else. A 3-2-1 countdown gives you time to get it up there.</li>
    <li><b>Shout clues.</b> Everyone who can see the card gives clues: describe it, act it out or hum it, but don’t say the word itself.</li>
    <li><b>Tilt to answer.</b> Tilt the screen down toward the floor when you get it right. Tilt it up to pass, as often as you like. You can also tap: right side for Correct, left side for Pass.</li>
    <li><b>Score.</b> Each correct card is one point for the guesser’s team, or for the guesser alone in free-for-all. When time runs out you see every card you got and passed. Highest score after the last round wins.</li>
  </ol>
}
