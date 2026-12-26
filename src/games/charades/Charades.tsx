import { useEffect, useRef, type Dispatch } from 'react'
import { motion } from 'motion/react'
import type { CharadesVariant } from '../../content/prompts/charades'
import { useTimer } from '../../shared/hooks/useTimer'
import { useWakeLock } from '../../shared/hooks/useWakeLock'
import { activePacks, durations, makeDeck, minPlayers, roundOptions, settingsError, turnInfo, visiblePacks,
  type CharadesSettings, type Mark, type Match, type MatchAction, type Team } from './logic'
import { playSound } from '../../shared/audio/sounds'
import { usePrefs } from '../../shared/prefs'
import { AdultToggle } from '../../shared/ui/AdultToggle'
import { Ghost, Spark } from '../../shared/ui/Background'
import { Button, Icon } from '../../shared/ui/UI'

interface Props {
  game: Match
  send: Dispatch<MatchAction>
  muted: boolean
  exiting: boolean
  home: () => void
}

const colors = [1, 2]

function TeamEditor({ index, team, minimum, nextName, change }: {
  index: number; team: Team; minimum: number; nextName: string; change: (team: Team) => void
}) {
  const { name, players } = team
  const label = 'Team ' + (index + 1)
  function add() {
    change({ ...team, players: [...players, nextName] })
  }
  return <section className="panel rc-team" aria-label={label}>
    <div className="player team-name">
      <Ghost id={colors[index]!}/>
      <input aria-label={label + ' name'} value={name} maxLength={24} placeholder={label}
        onFocus={e => e.currentTarget.select()} onChange={e => change({ ...team, name: e.target.value })}/>
      <Icon name="edit" size={17}/>
    </div>
    {players.map((player, i) => <div className="player" key={i}>
      <span>{i+1}</span>
      <input value={player} aria-label={label + ' player ' + (i+1)} placeholder={'Player ' + (i+1)}
        maxLength={24} onFocus={e => e.currentTarget.select()}
        onChange={e => change({ ...team, players: players.map((p, j) => i === j ? e.target.value : p) })}/>
      <Button className="icon" disabled={players.length <= minimum} aria-label={'Remove ' + player + ' from ' + name}
        onClick={() => change({ ...team, players: players.filter((_, j) => i !== j) })}><Icon name="close" size={17}/></Button>
    </div>)}
    <Button className="add" disabled={players.length === 6} onClick={add}><Icon name="plus"/>Add player</Button>
  </section>
}

function CharadesSetup({ settings, update, start }: {
  settings: CharadesSettings; update: (s: CharadesSettings) => void; start: () => void
}) {
  const { adultContent } = usePrefs()
  const error = settingsError(settings) || (activePacks(settings, adultContent).length ? '' : 'Choose at least one prompt pack.')
  const classic = settings.variant === 'classic'
  const packs = visiblePacks(settings.variant, adultContent)
  const names = settings.teams.flatMap(t => t.players.map(p => p.trim().toLowerCase()))
  let nextNumber = 1
  while (names.includes('player ' + nextNumber)) nextNumber++
  const selected = settings.packs
  const count = packs.reduce((sum, p) => sum + (selected.includes(p.id) ? p.prompts.length : 0), 0)
  return <div className="rc-setup">
    <div className="hero"><div>
      <h1>{classic ? 'Charades' : 'Reverse Charades'} <Spark/></h1>
      <p>{classic ? 'One person acts silently. Their teammates guess.' : 'One person guesses. Everyone else on their team acts.'}</p>
    </div></div>
    <div className="team-grid">
      {settings.teams.map((team, i) => <TeamEditor key={i} index={i} team={team} minimum={minPlayers[settings.variant]} nextName={'Player ' + nextNumber} change={value => {
        const teams: [Team, Team] = [...settings.teams]
        teams[i] = value
        update({ ...settings, teams })
      }}/>)}
    </div>
    <section className="panel rc-options">
      <div className="rc-settings">
        <div className="setting">
          <span className="label" id="seconds"><Icon name="clock"/>Turn length</span>
          <div className="segments" role="group" aria-labelledby="seconds">
            {durations.map(seconds => <Button key={seconds} aria-pressed={settings.seconds === seconds}
              onClick={() => update({ ...settings, seconds })}>{seconds}s</Button>)}
          </div>
        </div>
        <div className="setting">
          <span className="label" id="rounds"><Icon name="loop"/>Rounds</span>
          <div className="segments" role="group" aria-labelledby="rounds">
            {roundOptions.map(rounds => <Button key={rounds} aria-pressed={settings.rounds === rounds}
              onClick={() => update({ ...settings, rounds })}>{rounds}</Button>)}
          </div>
        </div>
        <AdultToggle label="18+ pack"/>
      </div>
      <p className="note">Both teams play once per round. {classic ? 'Actors' : 'Guessers'} rotate in the order above.</p>
      <div className="row"><h2><Icon name="grids"/>Prompt packs</h2><p className="note">{count} prompts</p></div>
      <div className="chips">
        {packs.map(pack => {
          const active = selected.includes(pack.id)
          return <Button key={pack.id} className="chip" aria-pressed={active} onClick={() => update({
            ...settings, packs: active ? selected.filter(id => id !== pack.id) : [...selected, pack.id],
          })}>
            <span aria-hidden="true">{pack.emoji}</span>{pack.name}{active && <Icon name="check" size={16}/>}
          </Button>
        })}
      </div>
    </section>
    <div className="launch">
      {error && <p className="error" role="alert">{error}</p>}
      <Button className="primary" onClick={start} disabled={!!error}><Icon name="play"/>Start Game</Button>
    </div>
  </div>
}

function Turn({ game, send, muted, exiting }: Props) {
  const { team, points, round } = turnInfo(game)
  const { left, fraction, paused, toggle, pause, expired } = useTimer(game.settings.seconds, muted, () => send({ type: 'end' }))
  const blocked = useRef(0)
  useWakeLock()
  useEffect(() => {
    if (exiting) pause()
    function conceal() {
      if (document.hidden) pause()
    }
    document.addEventListener('visibilitychange', conceal)
    return () => document.removeEventListener('visibilitychange', conceal)
  }, [exiting, pause])
  function mark(value: Mark) {
    if (paused || expired() || Date.now() < blocked.current) return
    blocked.current = Date.now() + 220
    playSound(value === 'correct' ? 'turn' : value === 'pass' ? 'hide' : 'vote', muted)
    send({ type: 'mark', mark: value })
  }
  const used = game.marks.includes('pass')
  const hidden = exiting || paused || !left
  return <div className="rc-turn">
    <div className="row"><span className="eyebrow">{team.name} · Round {round}</span><b>{points} {Math.abs(points) === 1 ? 'pt' : 'pts'}</b></div>
    <div className={left <= 10 ? 'rc-clock danger' : 'rc-clock'}>
      <span role="timer">{left}s</span><div><i style={{ transform: 'scaleX(' + fraction + ')' }}/></div>
      <Button className="sound" aria-label={paused ? 'Resume turn' : 'Pause turn'} disabled={!left} onClick={toggle}>
        <Icon name={paused ? 'play' : 'pause'}/>
      </Button>
    </div>
    <div className="prompt-card">
      <p className="eyebrow">{hidden ? 'Prompt hidden' : 'Act this out'}</p>
      {hidden ? <h1>{left ? 'Paused' : 'Time’s up!'}</h1> :
        <motion.h1 initial={{ scale: .92 }} animate={{ scale: 1 }} key={game.cursor}>
          {turnInfo(game).card}
        </motion.h1>}
    </div>
    {paused ? <>
      <Button className="primary" onClick={toggle}><Icon name="play"/>Resume</Button>
      <Button className="text" onClick={() => send({ type: 'end' })}>End turn early</Button>
    </> : <>
      <Button className="primary" disabled={hidden} onClick={() => mark('correct')}><Icon name="check"/>Correct +1</Button>
      <div className="controls">
        <Button className="secondary" disabled={used || hidden} onClick={() => mark('pass')}>{used ? 'Pass used' : 'Pass'}</Button>
        <Button className="secondary" disabled={hidden} onClick={() => mark('foul')}>Foul −1</Button>
      </div>
      <Button className="text" disabled={!game.marks.length || hidden}
        onClick={() => { if (!expired()) send({ type: 'undo' }) }}>Undo last</Button>
    </>}
  </div>
}

function Scores({ game }: { game: Match }) {
  return <div className="rc-scores">
    {game.settings.teams.map((t, i) => <div key={i}><Ghost id={colors[i]!}/>{t.name}<b>{game.scores[i]}</b></div>)}
  </div>
}

export function Charades(props: Props) {
  const { game, send, muted, home } = props
  const { phase, settings, scores } = game
  const { adultContent } = usePrefs()
  function start() {
    playSound('start', muted)
    send({ type: 'start', deck: makeDeck(settings, adultContent) })
  }
  if (phase === 'setup') return <CharadesSetup settings={settings} update={settings => send({ type: 'configure', settings })} start={start}/>
  const { teamIndex, team, player, round, correct, fouls, points, last } = turnInfo(game)
  const classic = settings.variant === 'classic'
  if (phase === 'ready') return <>
    <p className="eyebrow">Round {round} of {settings.rounds} · {team.name}</p>
    <Ghost id={colors[teamIndex]!}/>
    <h1>{player} {classic ? 'acts' : 'guesses'}</h1>
    {classic
      ? <p>Everyone else on {team.name} guesses out loud. Have an opponent stand behind the guessers and show the screen only to {player}.</p>
      : <p>Everyone else on {team.name} acts silently. Have an opponent hold the phone behind {player}, facing the actors.</p>}
    <Scores game={game}/>
    <Button className="primary" onClick={() => {
      playSound('turn', muted)
      send({ type: 'play' })
    }}><Icon name="play"/>Start turn · {settings.seconds}s</Button>
    <p className="note">One pass per turn. {classic ? 'The actor' : 'The acting team'} loses a point for speaking or mouthing words.</p>
  </>
  if (phase === 'playing') return <Turn {...props}/>
  if (phase === 'recap') return <>
    <p className="eyebrow">Round {round} · Turn complete</p>
    <h1>{team.name}</h1>
    <div className="answer"><b>{points > 0 ? '+' : ''}{points} {Math.abs(points) === 1 ? 'point' : 'points'}</b>
      {correct} correct · {fouls} {fouls === 1 ? 'foul' : 'fouls'} · {game.marks.includes('pass') ? 'Pass used' : 'No pass'}
    </div>
    <Scores game={game}/>
    <Button className="primary" onClick={() => {
      playSound(last ? 'crew' : 'tap', muted)
      send({ type: 'next' })
    }}>{last ? 'See results' : 'Next team'}<Icon name="arrow"/></Button>
  </>
  const tied = scores[0] === scores[1]
  const winner = settings.teams[scores[0] > scores[1] ? 0 : 1]
  return <>
    <p className="eyebrow">Final score</p>
    <h1>{tied ? 'It’s a tie!' : winner.name + ' wins!'}</h1>
    <Scores game={game}/>
    <Button className="primary" onClick={start}><Icon name="loop"/>Play again</Button>
    <Button className="text" onClick={() => send({ type: 'setup' })}>Back to setup</Button>
    <Button className="text" onClick={home}>Choose a game</Button>
  </>
}

export function CharadesRules({ variant }: { variant: CharadesVariant }) {
  const classic = variant === 'classic'
  return <ol className="guide">
    <li><b>Make two teams.</b> Put {minPlayers[variant]}–6 people on each. Each team gets one turn per round and a new {classic ? 'actor' : 'guesser'} each turn.</li>
    {classic ? <>
      <li><b>Show the actor.</b> An opponent holds the phone behind the guessers, facing the actor, and taps the scoring buttons.</li>
      <li><b>Act silently.</b> Use gestures alone. Your teammates call out guesses. Act out as many prompts as you can before time runs out.</li>
    </> : <>
      <li><b>Face the actors.</b> An opponent holds the screen behind the guesser and taps the scoring buttons. Only the actors should see the prompt.</li>
      <li><b>Act together.</b> Use gestures and nearby props. Only the guesser can speak. Get through as many prompts as you can before time runs out.</li>
    </>}
    <li><b>Keep score.</b> Tap Correct for one point, Pass to skip once per turn, or Foul to deduct one point for speaking or mouthing words. Each tap gives you a new prompt.</li>
    <li><b>Win on points.</b> The highest score after both teams finish the last round wins. Equal scores mean a draw.</li>
  </ol>
}
