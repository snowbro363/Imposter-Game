import { useEffect, useEffectEvent, useRef, useState, type Dispatch } from 'react'
import { motion } from 'motion/react'
import type { RarePrompt } from '../../content/prompts/rare-answer'
import { playSound } from '../../shared/audio/sounds'
import { useTimer } from '../../shared/hooks/useTimer'
import { useWakeLock } from '../../shared/hooks/useWakeLock'
import { drawFromBag, readHistory, writeHistory } from '../../shared/lib/bag'
import { joinNames } from '../../shared/lib/players'
import { secureRandom } from '../../shared/lib/rng'
import { usePrefs } from '../../shared/prefs'
import { AdultToggle } from '../../shared/ui/AdultToggle'
import { Ghost, Spark } from '../../shared/ui/Background'
import { Choice, Confetti, DeckPicker, Launch, PlayersPanel } from '../../shared/ui/Setup'
import { Button, Icon } from '../../shared/ui/UI'
import { RareAnswerArt } from './Art'
import { activePacks, isFinal, maxAnswer, playerLimits, points, rarityOf, roundOptions, secondOptions, settingsError, standings, visiblePacks,
  winners, type Action, type Match, type Rarity, type Settings } from './logic'

interface Props { match: Match; send: Dispatch<Action>; paused: boolean; home: () => void }

const historyKey = 'rare-answer.prompts'

function KeepAwake() {
  useWakeLock()
  return null
}

/** Draw a prompt that has not come up until every chosen one has. */
function useDraw() {
  const { adultContent } = usePrefs()
  return (settings: Settings, avoid?: string): RarePrompt | undefined => {
    const prompts = activePacks(settings, adultContent).flatMap(p => p.prompts)
    const history = readHistory(historyKey)
    const draw = drawFromBag(prompts, p => p.id, history, secureRandom, avoid)
    if (!draw) return undefined
    // Keep the history of packs that are switched off right now.
    const chosen = new Set(prompts.map(p => p.id))
    writeHistory(historyKey, [...history.filter(id => !chosen.has(id)), ...draw.used])
    return draw.item
  }
}

function Setup({ settings: s, update, start }: { settings: Settings; update: (s: Settings) => void; start: () => void }) {
  const { adultContent } = usePrefs()
  const change = (patch: Partial<Settings>) => update({ ...s, ...patch })
  const on = activePacks(s, adultContent)
  const error = settingsError(s) || (on.length ? '' : 'Choose at least one pack.')
  return <>
    <div className="hero ra-hero">
      <div><h1>Rare Answer <Spark/></h1><p>Think of something. Now think of something weirder.</p></div>
      <RareAnswerArt/>
    </div>
    <div className="board">
      <PlayersPanel players={s.players} min={playerLimits[0]} max={playerLimits[1]} change={players => change({ players })}/>
      <div className="options">
        <section className="panel rules">
          <h2><Icon name="sliders" size={24}/>Game settings</h2>
          <Choice id="ra-mode" label="Mode" icon="play" value={s.mode} set={mode => change({ mode })} options={[['secret', 'Secret'], ['loud', 'Out Loud']]}/>
          <p className="note">{s.mode === 'secret' ? 'Pass the phone and type in private. Rare answers score more.' : 'Everyone shouts at once, then you tap who was unique. No typing.'}</p>
          <Choice id="ra-rounds" label="Rounds" icon="loop" value={s.rounds} set={rounds => change({ rounds })} options={roundOptions.map(n => [n, String(n)] as const)}/>
          {s.mode === 'secret' && <Choice id="ra-time" label="Time to answer" icon="clock" value={s.seconds} set={seconds => change({ seconds })}
            options={secondOptions.map(n => [n, n ? n + 's' : 'Off'] as const)}/>}
          <AdultToggle label="18+ pack"/>
        </section>
        <DeckPicker title="Packs" note={on.reduce((n, p) => n + p.prompts.length, 0) + ' questions'} decks={visiblePacks(adultContent)}
          selected={s.packs} change={packs => change({ packs })}/>
      </div>
    </div>
    <Launch error={error} start={start}/>
  </>
}

const progress = (match: Match) => `Round ${match.round} of ${match.settings.rounds}${isFinal(match) ? ' · Double points' : ''}`

function Question({ match, small = false }: { match: Match; small?: boolean }) {
  return <div className={'ra-question' + (small ? ' small' : '')}><h1>{match.prompt!.text}</h1></div>
}

function PromptScreen({ match, send }: Props) {
  const { muted } = usePrefs()
  const draw = useDraw()
  const loud = match.settings.mode === 'loud'
  return <>
    <KeepAwake/>
    <p className="eyebrow">{progress(match)}</p>
    <Question match={match}/>
    <p>{loud ? 'Think of an answer. Don’t say it yet.' : 'Think of an answer nobody else will give. Keep it to yourself.'}</p>
    <Button className="primary" onClick={() => {
      playSound('turn', muted)
      send({ type: 'go' })
    }}>{loud ? <><Icon name="play"/>Count down</> : <>Everyone’s ready <Icon name="arrow"/></>}</Button>
    <Button className="text" onClick={() => {
      const prompt = draw(match.settings, match.prompt!.id)
      if (!prompt) return
      playSound('flip', muted)
      send({ type: 'swap', prompt })
    }}><Icon name="shuffle" size={18}/>New question</Button>
  </>
}

function Handoff({ match, send }: Props) {
  const { muted } = usePrefs()
  const name = match.settings.players[match.writer]
  return <>
    <KeepAwake/>
    <p className="eyebrow">{match.writer + 1} of {match.settings.players.length}</p>
    <Ghost id={match.writer % 12}/>
    <h1>Pass the phone to<br/><strong>{name}</strong></h1>
    <p>No peeking.</p>
    <Button className="primary" onClick={() => {
      playSound('flip', muted)
      send({ type: 'ready' })
    }}>I’m {name} <Icon name="arrow"/></Button>
  </>
}

function Clock({ seconds, paused, end }: { seconds: number; paused: boolean; end: () => void }) {
  const { muted } = usePrefs()
  const { left, fraction, pause, toggle, paused: held } = useTimer(seconds, muted, end)
  useEffect(() => { if (paused) pause() }, [paused, pause])
  return <div className={'ra-clock' + (left <= 5 ? ' danger' : '')}>
    <span className="track"><span className="fill" style={{ width: fraction * 100 + '%' }}/></span>
    {held ? <Button className="text" onClick={toggle}><Icon name="play" size={16}/>Resume</Button> : <span role="timer">{left}s</span>}
  </div>
}

function Write({ match, send, paused }: Props) {
  const { muted } = usePrefs()
  const [text, setText] = useState('')
  const input = useRef<HTMLInputElement>(null)
  // The stage moves focus to <main> on a new screen, so take it back right after.
  useEffect(() => {
    const timer = window.setTimeout(() => input.current?.focus(), 60)
    return () => clearTimeout(timer)
  }, [])
  function submit() {
    playSound('vote', muted)
    send({ type: 'answer', text })
  }
  const timeUp = useEffectEvent(submit)
  const [over, setOver] = useState(false)
  useEffect(() => { if (over) timeUp() }, [over])
  return <>
    <KeepAwake/>
    <p className="eyebrow">{match.settings.players[match.writer]}</p>
    <Question match={match} small/>
    {match.settings.seconds > 0 && <Clock seconds={match.settings.seconds} paused={paused} end={() => setOver(true)}/>}
    <form onSubmit={e => {
      e.preventDefault()
      submit()
    }}>
      <input ref={input} aria-label="Your answer" placeholder="Your answer" value={text} maxLength={maxAnswer} autoComplete="off" autoCorrect="off"
        spellCheck={false} enterKeyHint="done" onChange={e => setText(e.target.value)}/>
      <Button type="submit" className="primary">{text.trim() ? <><Icon name="lock"/>Lock it in and hide</> : 'I’ve got nothing'}</Button>
    </form>
  </>
}

function Shout({ match, send }: Props) {
  const { muted } = usePrefs()
  const [count, setCount] = useState(3)
  const [chosen, setChosen] = useState<number[]>([])
  useEffect(() => {
    if (!count) return
    playSound('tick', muted)
    const timer = window.setTimeout(() => setCount(count - 1), 900)
    return () => clearTimeout(timer)
  }, [count, muted])
  if (count) return <>
    <KeepAwake/>
    <Question match={match} small/>
    <motion.p key={count} className="ra-count" role="status" initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{count}</motion.p>
  </>
  return <>
    <KeepAwake/>
    <Question match={match} small/>
    <p className="ra-now" role="status">Now!</p>
    <h2 className="ra-ask">Who said something nobody else did?</h2>
    <div className="choices" role="group" aria-label="Unique answers">
      {match.settings.players.map((name, i) => <Button key={i} className="secondary" aria-pressed={chosen.includes(i)} onClick={() => {
        playSound('tap', muted)
        setChosen(chosen.includes(i) ? chosen.filter(p => p !== i) : [...chosen, i])
      }}><Ghost id={i % 12}/>{name}</Button>)}
    </div>
    <Button className="primary" onClick={() => {
      playSound('vote', muted)
      send({ type: 'unique', players: chosen })
    }}>{chosen.length ? 'Give them the points' : 'Nobody was unique'}</Button>
  </>
}

const labels: Record<Rarity, string> = { rare: 'Rare', obvious: 'Obvious', same: 'Same answer', none: 'Doesn’t count' }
const order: Rarity[] = ['none', 'same', 'obvious', 'rare']

function RevealScreen({ match, send }: Props) {
  const { muted } = usePrefs()
  const { players } = match.settings
  const prompt = match.prompt!
  const [picked, setPicked] = useState<number[]>([])
  const blank = players.filter((_, i) => !match.groups.some(g => g.players.includes(i)))
  const times = isFinal(match) ? 2 : 1
  // Worst first, so the rare ones land last. The order is fixed on arrival, so nothing jumps while judging.
  const [ranks] = useState(() => new Map(match.groups.map(g => [g.text, order.indexOf(rarityOf(prompt, g))])))
  const list = match.groups.map((group, index) => ({ group, index })).sort((a, b) => (ranks.get(a.group.text) ?? 0) - (ranks.get(b.group.text) ?? 0))
  const only = picked.length === 1 ? match.groups[picked[0]!] : undefined
  const [edited, setEdited] = useState(false)
  function act(action: Action) {
    playSound('tap', muted)
    setEdited(true)
    send(action)
    setPicked([])
  }
  return <>
    <KeepAwake/>
    <p className="eyebrow">{progress(match)}</p>
    <Question match={match} small/>
    {!match.groups.length && <p>Nobody wrote anything. Impressive.</p>}
    <ul className="ra-answers">
      {list.map(({ group, index }, i) => {
        const rarity = rarityOf(prompt, group)
        return <motion.li key={group.players.join('-')} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: edited ? 0 : i * .35 }}>
          <Button className={rarity} aria-pressed={picked.includes(index)} onClick={() => {
            playSound('tap', muted)
            setPicked(picked.includes(index) ? picked.filter(n => n !== index) : [...picked, index])
          }}>
            <span className="ra-said"><b>{group.text}</b><small>{joinNames(group.players.map(p => players[p]!))}</small></span>
            <span className="ra-worth"><b>+{points[rarity] * times}</b><small>{labels[rarity]}</small></span>
          </Button>
        </motion.li>
      })}
    </ul>
    {blank.length > 0 && <p className="note">No answer: {joinNames(blank)}</p>}
    <div className="ra-tools" aria-live="polite">
      {!picked.length ? <p className="note">Something wrong? Tap an answer to fix it.</p> : <>
        {only && <Button className="secondary" onClick={() => act({ type: 'toggle', group: picked[0]! })}>{only.out ? 'It counts' : 'Doesn’t count'}</Button>}
        {only && only.players.length > 1 && <Button className="secondary" onClick={() => act({ type: 'split', group: picked[0]! })}>Not the same</Button>}
        {only && <p className="note">Tap another one to mark them as the same answer.</p>}
        {picked.length > 1 && <Button className="secondary" onClick={() => act({ type: 'merge', groups: picked })}>Same answer</Button>}
      </>}
    </div>
    <Button className="primary" onClick={() => {
      playSound('turn', muted)
      send({ type: 'accept' })
    }}>Count the points <Icon name="arrow"/></Button>
  </>
}

function Table({ match, gains = false }: { match: Match; gains?: boolean }) {
  const won = gains ? [] : winners(match)
  return <ol className="ra-table">{standings(match).map((row, i) => <li key={row.player} className={won.includes(row.player) ? 'won' : ''}>
    <span>{i + 1}</span><Ghost id={row.player % 12}/><b>{match.settings.players[row.player]}</b>
    {gains && <em>{match.gained[row.player] ? '+' + match.gained[row.player] : '–'}</em>}
    {!gains && <small>{row.rare} rare</small>}
    <strong>{row.score}</strong>
  </li>)}</ol>
}

function Scores({ match, send }: Props) {
  const { muted } = usePrefs()
  const draw = useDraw()
  const last = isFinal(match)
  return <>
    <KeepAwake/>
    <p className="eyebrow">{progress(match)}</p>
    <h1>Scores</h1>
    <Table match={match} gains/>
    <Button className="primary" onClick={() => {
      const prompt = last ? undefined : draw(match.settings, match.prompt!.id)
      playSound(prompt ? 'turn' : 'crew', muted)
      send({ type: 'next', prompt })
    }}>{last ? 'See the winner' : 'Next question'} <Icon name="arrow"/></Button>
  </>
}

function Results({ match, send, home, again }: Props & { again: () => void }) {
  const won = winners(match)
  return <>
    {won.length > 0 && <Confetti/>}
    <p className="eyebrow">Results</p>
    <h1>{won.length ? joinNames(won.map(i => match.settings.players[i]!)) + (won.length > 1 ? ' tie!' : ' wins!') : 'Not one original thought'}</h1>
    <Table match={match}/>
    <Button className="primary" onClick={again}><Icon name="loop"/>Play again</Button>
    <Button className="text" onClick={() => send({ type: 'setup' })}>Change setup</Button>
    <Button className="text" onClick={home}>Choose a game</Button>
  </>
}

export function RareAnswer(props: Props) {
  const { match, send } = props
  const { muted } = usePrefs()
  const draw = useDraw()
  function start() {
    const prompt = draw(match.settings)
    if (!prompt) return
    playSound('start', muted)
    send({ type: 'start', prompt })
  }
  switch (match.phase) {
    case 'setup': return <Setup settings={match.settings} update={settings => send({ type: 'configure', settings })} start={start}/>
    case 'prompt': return <PromptScreen {...props}/>
    case 'handoff': return <Handoff {...props}/>
    case 'write': return <Write key={match.writer} {...props}/>
    case 'shout': return <Shout {...props}/>
    case 'reveal': return <RevealScreen {...props}/>
    case 'scores': return <Scores {...props}/>
    case 'results': return <Results {...props} again={start}/>
  }
}
