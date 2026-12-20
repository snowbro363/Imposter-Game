import { useEffect, useState, type Dispatch } from 'react'
import { motion } from 'motion/react'
import { playSound } from '../../shared/audio/sounds'
import { useWakeLock } from '../../shared/hooks/useWakeLock'
import { usePrefs } from '../../shared/prefs'
import { Ghost } from '../../shared/ui/Background'
import { Button, Icon } from '../../shared/ui/UI'
import { activePacks, awards, ballotOptions, countdownFrom, joinNames, lastRound, type Action, type Match,
  type RoundResult } from './logic'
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

function useDraw() {
  const { adultContent } = usePrefs()
  return (match: Match, avoid?: string) => drawPrompt(activePacks(match.settings, adultContent), Math.random, avoid)
}

function progress(match: Match) {
  const { rounds } = match.settings
  return rounds ? 'Prompt ' + match.round + ' of ' + rounds : 'Prompt ' + match.round + ' · Endless'
}

export function PromptCard({ prompt, small = false }: { prompt: string; small?: boolean }) {
  return <div className={'ml-prompt' + (small ? ' small' : '')}>
    <p className="eyebrow">Who’s most likely to…</p>
    <motion.h1 key={prompt} initial={{ scale: .92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{prompt}?</motion.h1>
  </div>
}

function PromptScreen({ match, send }: Props) {
  const { muted } = usePrefs()
  const draw = useDraw()
  const point = match.settings.mode === 'point'
  return <>
    <KeepAwake/>
    <p className="eyebrow">{progress(match)}</p>
    <PromptCard prompt={match.prompt}/>
    <p>{point ? 'Read it out loud. When everyone is ready, count down and point.' : 'Read it out loud, then pass the phone around to vote in private.'}</p>
    <Button className="primary" onClick={() => {
      playSound(point ? 'tick' : 'turn', muted)
      send({ type: 'go' })
    }}>{point ? <><Icon name="play"/>Count down</> : <><Icon name="lock"/>Start the vote</>}</Button>
    <Button className="text" onClick={() => {
      const prompt = draw(match, match.prompt)
      if (!prompt) return
      playSound('flip', muted)
      send({ type: 'swap', prompt })
    }}><Icon name="shuffle" size={18}/>New prompt</Button>
  </>
}

function Point({ match, send, paused }: Props) {
  const { muted } = usePrefs()
  const { players } = match.settings
  const [count, setCount] = useState(countdownFrom)
  const [choice, setChoice] = useState<number | 'tie' | null>(null)
  const [tied, setTied] = useState<number[]>([])
  useEffect(() => {
    if (paused || count <= 0) return
    const timer = window.setTimeout(() => {
      const next = count - 1
      playSound(next ? 'tick' : 'start', muted)
      if (!next) navigator.vibrate?.(60)
      setCount(next)
    }, 850)
    return () => clearTimeout(timer)
  }, [count, paused, muted])
  function record(winners: number[]) {
    playSound('vote', muted)
    send({ type: 'record', winners })
  }
  const tie = choice === 'tie'
  return <>
    <KeepAwake/>
    <p className="eyebrow">{progress(match)}</p>
    <PromptCard prompt={match.prompt} small={count === 0}/>
    {count > 0 ? <motion.div key={count} className="ml-count" role="timer" initial={{ scale: 1.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 22 }}>{count}</motion.div> : <>
      <motion.div className="ml-go" initial={{ scale: .3, rotate: -12 }} animate={{ scale: 1, rotate: -4 }}
        transition={{ type: 'spring', stiffness: 380, damping: 14 }}>Point!</motion.div>
      <h2 className="ml-ask">Who got the most fingers?</h2>
      <div className="choices">
        {players.map((name, i) => <Button key={i} className="secondary" aria-pressed={choice === i} onClick={() => {
          setChoice(i)
          setTied([])
        }}><Ghost id={i % 12}/>{name}</Button>)}
        <Button className="secondary" aria-pressed={tie} onClick={() => setChoice('tie')}>Tie</Button>
      </div>
      {tie && <fieldset className="ml-tied">
        <legend>Who tied? Choose at least two.</legend>
        <div className="chips">
          {players.map((name, i) => <Button key={i} className="chip" aria-pressed={tied.includes(i)}
            onClick={() => setTied(tied.includes(i) ? tied.filter(t => t !== i) : [...tied, i])}>
            {name}{tied.includes(i) && <Icon name="check" size={16}/>}
          </Button>)}
        </div>
      </fieldset>}
      <Button className="primary" disabled={choice === null || (tie && tied.length < 2)} onClick={() => {
        if (choice === null) return
        record(tie ? tied : [choice])
      }}><Icon name="check"/>{tie ? 'Record the tie' : 'Record'}</Button>
      <Button className="text" onClick={() => {
        setChoice(null)
        setTied([])
        playSound('tick', muted)
        setCount(countdownFrom)
      }}><Icon name="loop" size={18}/>Count again</Button>
      <Button className="text" onClick={() => record([])}>No clear winner, skip it</Button>
    </>}
  </>
}

function Handoff({ match, send }: Props) {
  const { muted } = usePrefs()
  const { players } = match.settings
  const voter = match.voter
  return <>
    <KeepAwake/>
    <p className="eyebrow">Voter {voter + 1} of {players.length}</p>
    <Ghost id={voter % 12}/>
    <h1>Pass the phone to<br/><strong>{players[voter]}</strong></h1>
    <p>{voter > 0 ? 'Previous vote hidden. ' : ''}Keep your vote private.</p>
    <Button className="primary" onClick={() => {
      playSound('flip', muted)
      send({ type: 'ready' })
    }}><Icon name="lock"/>Ready to vote</Button>
  </>
}

/** One player's private ballot. It knows nothing about earlier votes, so none can show. */
export function Ballot({ match, send }: Pick<Props, 'match' | 'send'>) {
  const { muted } = usePrefs()
  const { players } = match.settings
  const voter = match.voter
  const [choice, setChoice] = useState<number | null>(null)
  useEffect(() => {
    const clear = () => setChoice(null)
    document.addEventListener('visibilitychange', clear)
    return () => document.removeEventListener('visibilitychange', clear)
  }, [])
  return <>
    <p className="eyebrow">{players[voter]}’s vote</p>
    <PromptCard prompt={match.prompt} small/>
    <div className="choices">
      {ballotOptions(match.settings, voter).map(i =>
        <Button key={i} className="secondary" aria-pressed={choice === i} onClick={() => setChoice(i)}>
          <Ghost id={i % 12}/>{i === voter ? 'Me' : players[i]}
        </Button>)}
    </div>
    <Button className="primary" disabled={choice === null} onClick={() => {
      if (choice === null) return
      setChoice(null)
      playSound('vote', muted)
      navigator.vibrate?.(20)
      send({ type: 'vote', target: choice })
    }}><Icon name="lock"/>Vote and hide</Button>
  </>
}

function Counted({ send }: Props) {
  const { muted } = usePrefs()
  return <>
    <p className="eyebrow">Voting complete</p>
    <h1>Votes are in!</h1>
    <p>Put the phone where everyone can see it.</p>
    <Button className="primary" onClick={() => {
      playSound('suspense', muted)
      send({ type: 'reveal' })
    }}>Reveal results</Button>
  </>
}

/** The vote chart: one bar per player, most votes first, every bar labelled with a name and a count. */
export function VoteChart({ names, counts, winners }: { names: readonly string[]; counts: readonly number[]; winners: readonly number[] }) {
  const max = Math.max(1, ...counts)
  const order = names.map((_, i) => i).sort((a, b) => counts[b]! - counts[a]! || a - b)
  return <ol className="ml-chart" aria-label="Votes">
    {order.map((i, rank) => {
      const count = counts[i]!
      return <li key={i} className={winners.includes(i) ? 'won' : ''}>
        <span className="who"><Ghost id={i % 12}/><span className="name">{names[i]}</span></span>
        <span className="track">
          <motion.span className="fill" initial={{ width: '0%' }} animate={{ width: (count / max) * 100 + '%' }}
            transition={{ delay: .25 + rank * .12, duration: .6, ease: 'easeOut' }}/>
        </span>
        <b className="count" aria-label={count + (count === 1 ? ' vote' : ' votes')}>{count}</b>
      </li>
    })}
  </ol>
}

function Headline({ result, names }: { result: RoundResult; names: readonly string[] }) {
  const { winners, prompt } = result
  if (!winners.length) return <><h1>No winner this time</h1><p>Nobody gets this one.</p></>
  const who = joinNames(winners.map(i => names[i]!))
  return <>
    <div className="ml-winners">{winners.map(i => <Ghost key={i} id={i % 12}/>)}</div>
    <h1><strong>{who}</strong></h1>
    <p className="ml-title">{winners.length > 1 ? 'tie as most likely to' : 'is most likely to'} {prompt}</p>
  </>
}

function Result({ match, send }: Props) {
  const { muted } = usePrefs()
  const draw = useDraw()
  const { players } = match.settings
  const result = match.results.at(-1)!
  const last = lastRound(match)
  const endless = !match.settings.rounds
  function next() {
    const prompt = last ? undefined : draw(match)
    playSound(prompt ? 'turn' : 'crew', muted)
    send({ type: 'next', prompt })
  }
  return <>
    <KeepAwake/>
    <p className="eyebrow">{progress(match)}</p>
    <Headline result={result} names={players}/>
    {result.counts && <VoteChart names={players} counts={result.counts} winners={result.winners}/>}
    <Button className="primary" onClick={next}>{last ? <><Icon name="check"/>See the awards</> : <>Next prompt <Icon name="arrow"/></>}</Button>
    {!last && <Button className="text" onClick={() => {
      playSound('crew', muted)
      send({ type: 'finish' })
    }}>{endless ? 'End game and see awards' : 'End early and see awards'}</Button>}
  </>
}

function Awards({ match, send, home }: Props) {
  const { muted } = usePrefs()
  const draw = useDraw()
  const { players, mode } = match.settings
  const { list, top } = awards(match)
  const most = list[0]?.wins ?? 0
  const heading = !top.length ? 'No titles this time' : top.length === 1 ? players[top[0]!] + ' takes the crown!'
    : joinNames(top.map(i => players[i]!)) + ' share the crown!'
  return <>
    <p className="eyebrow">Awards · {match.results.length} {match.results.length === 1 ? 'prompt' : 'prompts'}</p>
    {top.length > 0 && <div className="ml-winners">{top.map(i => <Ghost key={i} id={i % 12}/>)}</div>}
    <h1>{heading}</h1>
    {top.length > 0 && <p>{most} {most === 1 ? 'prompt' : 'prompts'} won{top.length > 1 ? ' each' : ''}.</p>}
    <ul className="ml-awards">
      {list.map(a => <li key={a.player} className={top.includes(a.player) ? 'top' : ''}>
        <Ghost id={a.player % 12}/>
        <div>
          <b className="name">{players[a.player]}</b>
          <p className="award">{a.title ? <>Most likely to: <em>{a.title}</em></> : <em>Kept a clean record</em>}
            {a.sharedWith.length > 0 && <small> (shared with {joinNames(a.sharedWith.map(i => players[i]!))})</small>}</p>
          <p className="note">{a.wins} {a.wins === 1 ? 'prompt' : 'prompts'} won
            {mode === 'vote' && <> · {a.votes} {a.votes === 1 ? 'vote' : 'votes'}</>}</p>
        </div>
      </li>)}
    </ul>
    <Button className="primary" onClick={() => {
      const prompt = draw(match)
      if (!prompt) return
      playSound('start', muted)
      send({ type: 'start', prompt })
    }}><Icon name="loop"/>Play again</Button>
    <Button className="text" onClick={() => send({ type: 'setup' })}>Back to setup</Button>
    <Button className="text" onClick={home}>Choose a game</Button>
  </>
}

export function MostLikely(props: Props) {
  const { match, send } = props
  const { muted, adultContent } = usePrefs()
  switch (match.phase) {
    case 'setup': {
      const { settings } = match
      return <Setup settings={settings} update={settings => send({ type: 'configure', settings })} start={() => {
        const prompt = drawPrompt(activePacks(settings, adultContent))
        if (!prompt) return
        playSound('start', muted)
        send({ type: 'start', prompt })
      }}/>
    }
    case 'prompt': return <PromptScreen {...props}/>
    case 'point': return <Point {...props}/>
    case 'handoff': return <Handoff {...props}/>
    case 'ballot': return <Ballot key={match.voter} match={match} send={send}/>
    case 'counted': return <Counted {...props}/>
    case 'result': return <Result {...props}/>
    case 'awards': return <Awards {...props}/>
  }
}
