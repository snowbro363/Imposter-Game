import { useEffect, useRef, useState, type Dispatch } from 'react'
import { draftQuestions } from '../../content/prompts/draft-questions'
import { statIds, type Character, type Universe } from '../../content/universes/types'
import { playSound } from '../../shared/audio/sounds'
import { useTimer } from '../../shared/hooks/useTimer'
import { useWakeLock } from '../../shared/hooks/useWakeLock'
import { usePrefs } from '../../shared/prefs'
import { drawManyFromBag, readHistory, writeHistory } from '../../shared/lib/bag'
import { secureRandom } from '../../shared/lib/rng'
import { shuffle } from '../../shared/lib/shuffle'
import { Button, Icon } from '../../shared/ui/UI'
import { Board } from './Board'
import { characterOf, currentPlayer, currentTopic, drawOffer, friendsJudge, isLastTurn, makePlan, modeOf, rankingRound,
  rankingScore, reelsOf, slotsOf, slotValue, statNames, topicName, topicValue, universeOf,
  type Action, type Match, type Settings } from './logic'
import { Portrait } from './Portrait'
import { reelPool } from './portraits'
import { Reel, type Spin } from './Reel'
import { Results, Verdict } from './Results'
import { Setup } from './Setup'

export interface Props {
  match: Match
  send: Dispatch<Action>
  paused: boolean
  home: () => void
}

/** How many recently shown characters are kept less likely across matches. */
const remember = 45
const recentKey = (universe: string) => 'character-draft.recent.' + universe
const questionKey = 'character-draft.questions'

export function startAction(settings: Settings): Action {
  const { items, used } = drawManyFromBag(draftQuestions, q => q.id, readHistory(questionKey),
    settings.mode === 'versus' ? settings.duels : 0, secureRandom)
  if (items.length) writeHistory(questionKey, used)
  return { type: 'start', plan: makePlan(settings, items, secureRandom) }
}

function KeepAwake() {
  useWakeLock()
  return null
}

function progress(match: Match) {
  const { settings: s, turn, order } = match
  const name = modeOf(s.mode).name
  if (s.mode === 'versus') return `${name} · ${turn + 1} of ${match.duels.length}`
  if (s.mode === 'ranking') return s.rankings > 1 ? `${name} · Round ${rankingRound(match) + 1} of ${s.rankings}` : name
  const pick = order.slice(0, turn + 1).filter(p => p === currentPlayer(match)).length
  return `${name} · Pick ${pick} of ${slotsOf(s.mode).length}`
}

function About({ universe, character }: { universe: Universe; character: Character }) {
  return <div className="cd-about">
    <p>{character.blurb}</p>
    <ul className="cd-tags">{character.teams.map(id => <li key={id}>{universe.teams[id]}</li>)}</ul>
  </div>
}

/** Roll, stop, then (outside Who's Better) choose where the character goes. */
function RollScreen({ match, send, paused }: Props) {
  const { muted } = usePrefs()
  const { settings: s, phase, offer } = match
  const universe = universeOf(s)
  const versus = s.mode === 'versus'
  const ranking = s.mode === 'ranking'
  const player = currentPlayer(match)
  const board = match.boards[player]!
  const duel = match.duels[match.turn]
  // After the first of a blind ranking's five characters, the next roll starts by itself.
  const [spin, setSpin] = useState<Spin>(() => ranking && board.some(id => id !== null) ? 'spin' : 'idle')
  const [roll, setRoll] = useState(0)
  const [pool, setPool] = useState(() => shuffle(reelPool(universe, universe.characters)))
  const [drawn, setDrawn] = useState<string[]>([])
  const [choice, setChoice] = useState<string | null>(null)
  const started = useRef(0)
  const placing = phase === 'place'
  const reels = reelsOf(s)
  const shown = spin === 'idle' ? (placing ? offer : []) : drawn
  const chosen = placing ? (offer.length === 1 ? offer[0]! : choice) : null
  const character = chosen ? characterOf(universe, chosen) : undefined
  const left = match.rerolls[player] ?? 0
  const others = s.players.map((_, i) => i).filter(i => i !== player)

  function begin() {
    started.current = Date.now()
    setPool(shuffle(reelPool(universe, universe.characters)))
    setDrawn([])
    setChoice(null)
    setRoll(n => n + 1)
    setSpin('spin')
    playSound('tap', muted)
  }
  function stop() {
    // A double tap on Roll should not stop it straight away.
    if (spin !== 'spin' || Date.now() - started.current < 300) return
    setDrawn(drawOffer(match, secureRandom, readHistory(recentKey(universe.id))))
    setSpin('stop')
  }
  function landed() {
    setSpin('idle')
    const key = recentKey(universe.id)
    writeHistory(key, [...readHistory(key).filter(id => !drawn.includes(id)), ...drawn].slice(-remember))
    send({ type: 'offer', ids: drawn })
  }

  return <>
    <KeepAwake/>
    <p className="eyebrow">{progress(match)}</p>
    {versus && duel
      ? <h1><strong>{s.players[duel.players[0]]}</strong> vs <strong>{s.players[duel.players[1]]}</strong></h1>
      : <h1><strong>{s.players[player]}</strong></h1>}
    {ranking && <p>Rank by <b>{topicName(currentTopic(match))}</b>. #1 is the highest.</p>}
    <div className={'cd-reels reels-' + reels}>
      {Array.from({ length: reels }, (_, i) => {
        const target = shown[i] ? characterOf(universe, shown[i]) : undefined
        const reel = <Reel key={roll + '-' + i} universe={universe} pool={pool} spin={spin} target={target} reel={i} hold={paused}
          onLand={i === reels - 1 ? landed : undefined}/>
        return placing && reels > 1 && target
          ? <Button key={i} className="cd-pick" aria-pressed={choice === target.id} aria-label={'Pick ' + target.name} onClick={() => {
            playSound('tap', muted)
            setChoice(target.id)
          }}>{reel}</Button>
          : <div key={i} className="cd-pick">{reel}</div>
      })}
    </div>
    <div aria-live="polite">
      {character ? <>
        <About universe={universe} character={character}/>
        <p className="cd-ask">{ranking ? <>Where does <b>{character.name}</b> rank?</> : <>Lock <b>{character.name}</b> into a slot.</>}</p>
      </> : placing && <p className="cd-ask">Pick one of the three.</p>}
    </div>
    {!placing && <Button className="primary cd-roll" disabled={spin === 'stop'} onClick={spin === 'idle' ? begin : stop}>
      {spin === 'idle' ? <><Icon name="shuffle"/>Roll</> : spin === 'spin' ? 'Stop!' : 'Landing…'}
    </Button>}
    {!versus && <Board mode={s.mode} universe={universe} board={board} choosing={character} place={placing ? slot => {
      if (!chosen) return
      playSound('vote', muted)
      send({ type: 'place', id: chosen, slot })
    } : undefined}/>}
    {placing && left > 0 && <Button className="text" onClick={() => {
      send({ type: 'reroll' })
      begin()
    }}><Icon name="loop" size={18}/>Roll again ({left} left)</Button>}
    {!versus && !ranking && others.length > 0 && <details className="cd-others">
      <summary>See the other lineups</summary>
      {others.map(i => <div key={i}><b>{s.players[i]}</b><Board mode={s.mode} universe={universe} board={match.boards[i]!}/></div>)}
    </details>}
  </>
}

function Bar({ label, value, on }: { label: string; value: number; on?: boolean }) {
  return <li className={on ? 'on' : ''}>
    <span>{label}</span>
    <span className="track"><span className="fill" style={{ width: value + '%' }}/></span>
    <b>{value}</b>
  </li>
}

function Placed({ match, send }: Props) {
  const { muted } = usePrefs()
  const { settings: s } = match
  const universe = universeOf(s)
  const player = currentPlayer(match)
  const board = match.boards[player]!
  const last = isLastTurn(match)
  const following = match.order[match.turn + 1]
  const friends = friendsJudge(s)
  const label = last ? (friends ? 'Time to decide' : 'See the results')
    : following === player ? 'Roll again' : 'Pass to ' + s.players[following!]
  const next = <Button className="primary" onClick={() => {
    playSound(last && !friends ? 'crew' : 'turn', muted)
    send({ type: 'next' })
  }}>{label} <Icon name="arrow"/></Button>

  if (s.mode === 'ranking') {
    const topic = currentTopic(match)
    const picks = board.map(id => characterOf(universe, id!))
    const correct = [...picks].sort((a, b) => topicValue(b, topic) - topicValue(a, topic))
    const score = rankingScore(picks, topic)
    return <>
      <KeepAwake/>
      <p className="eyebrow">{progress(match)}</p>
      <h1><strong>{s.players[player]}</strong>: {score}/100</h1>
      <p>Ranked by {topicName(topic)}.</p>
      <table className="cd-order">
        <thead><tr><th scope="col">Your ranking</th><th scope="col">By the ratings</th></tr></thead>
        <tbody>{picks.map((c, i) => <tr key={c.id}>
          <td className={correct[i] === c ? 'right' : ''}>#{i + 1} {c.name}{correct[i] === c && <span role="img" aria-label=", correct"> ✓</span>}</td>
          <td>#{i + 1} {correct[i]!.name} <b>{topicValue(correct[i]!, topic)}</b></td>
        </tr>)}</tbody>
      </table>
      {next}
    </>
  }

  const slots = slotsOf(s.mode)
  const slot = slots[match.last]!
  const character = characterOf(universe, board[match.last]!)
  const value = slotValue(character, slot)
  const top = Math.max(...slots.map(x => slotValue(character, x)))
  const best = slots.find(x => slotValue(character, x) === top)!
  return <>
    <KeepAwake/>
    <p className="eyebrow">{s.players[player]} · {slot.name}</p>
    <h1>{character.name}</h1>
    <div className="cd-locked">
      <span className="cd-reel landed" data-tier={character.tier}><Portrait universe={universe} character={character} large/></span>
      {!friends && <b className="cd-score" aria-label={'Rating ' + value}>{value}</b>}
    </div>
    {friends ? <p>Locked in. Get your argument ready.</p> : <>
      <p>{value === top ? `That’s the best slot for ${character.name}.` : `${character.name} would have scored ${top} in ${best.name}.`}</p>
      <ul className="cd-bars">{slots.map(x => <Bar key={x.id} label={x.name} value={slotValue(character, x)} on={x === slot}/>)}</ul>
    </>}
    {next}
    <Board mode={s.mode} universe={universe} board={board} last={match.last} values={!friends}/>
  </>
}

function DebateClock({ seconds, paused }: { seconds: number; paused: boolean }) {
  const { muted } = usePrefs()
  const [over, setOver] = useState(false)
  const { left, fraction, pause, paused: held, toggle } = useTimer(seconds, muted, () => setOver(true))
  useEffect(() => {
    if (paused && !over) pause()
  }, [paused, over, pause])
  return <div className={'cd-clock' + (left <= 5 ? ' danger' : '')}>
    <span className="track"><span className="fill" style={{ width: fraction * 100 + '%' }}/></span>
    {over ? <b>Time! Vote now.</b> : <Button className="text" onClick={toggle} aria-label={held ? 'Resume timer' : 'Pause timer'}>
      <Icon name={held ? 'play' : 'pause'} size={16}/><span role="timer">{left}s to argue</span>
    </Button>}
  </div>
}

function Debate({ match, send, paused }: Props) {
  const { muted } = usePrefs()
  const { settings: s } = match
  const universe = universeOf(s)
  const duel = match.duels[match.turn]!
  function judge(winner: 0 | 1 | null) {
    playSound('vote', muted)
    send({ type: 'judge', winner })
  }
  return <>
    <KeepAwake/>
    <p className="eyebrow">{progress(match)}</p>
    <h1>{duel.question.text}</h1>
    {s.debate > 0 && <DebateClock seconds={s.debate} paused={paused}/>}
    <p>Argue your side. Then everyone else votes, and you tap the winner.</p>
    <div className="cd-reels reels-2 versus">
      {duel.players.map((player, side) => {
        const character = characterOf(universe, match.offer[side]!)
        return <Button key={side} className="cd-pick" aria-label={`${s.players[player]} wins with ${character.name}`}
          onClick={() => judge(side as 0 | 1)}>
          <b className="cd-owner">{s.players[player]}</b>
          <span className="cd-reel landed" data-tier={character.tier}><span className="cd-face">
            <Portrait universe={universe} character={character} large/><span className="cd-name">{character.name}</span>
          </span></span>
          <small>{character.blurb}</small>
        </Button>
      })}
    </div>
    <Button className="text" onClick={() => judge(null)}>Call it a draw</Button>
  </>
}

function Judged({ match, send }: Props) {
  const { muted } = usePrefs()
  const { settings: s } = match
  const universe = universeOf(s)
  const duel = match.duels[match.turn]!
  const { winner } = match.log.at(-1)!
  const pair = match.offer.map(id => characterOf(universe, id)) as [Character, Character]
  const { stat, text } = duel.question
  const gap = stat ? topicValue(pair[0], stat) - topicValue(pair[1], stat) : 0
  const favorite = gap > 0 ? 0 : gap < 0 ? 1 : null
  const last = isLastTurn(match)
  return <>
    <KeepAwake/>
    <p className="eyebrow">{text}</p>
    <h1>{winner === null ? 'It’s a draw' : <><strong>{s.players[duel.players[winner]]}</strong> wins with {pair[winner].name}</>}</h1>
    <p>{!stat ? 'No rating for that one. Your word is final.'
      : favorite === null ? `The ratings can’t split them on ${topicName(stat)}.`
      : favorite === winner ? `The ratings agree on ${topicName(stat)}.`
      : `The ratings would pick ${pair[favorite].name} for ${topicName(stat)}.`}</p>
    <table className="cd-compare">
      <thead><tr><th scope="col">{pair[0].name}</th><td/><th scope="col">{pair[1].name}</th></tr></thead>
      <tbody>{(['overall', ...statIds] as const).map(id => {
        const [a, b] = [topicValue(pair[0], id), topicValue(pair[1], id)]
        return <tr key={id} className={id === stat ? 'on' : ''}>
          <td className={a > b ? 'up' : ''}>{a}</td><th scope="row">{id === 'overall' ? 'Overall' : statNames[id]}</th><td className={b > a ? 'up' : ''}>{b}</td>
        </tr>
      })}</tbody>
    </table>
    <Button className="primary" onClick={() => {
      playSound(last ? 'crew' : 'turn', muted)
      send({ type: 'next' })
    }}>{last ? 'See the results' : 'Next match-up'} <Icon name="arrow"/></Button>
  </>
}

export function CharacterDraft(props: Props) {
  const { match, send } = props
  const { muted } = usePrefs()
  const start = () => {
    playSound('start', muted)
    send(startAction(match.settings))
  }
  switch (match.phase) {
    case 'setup': return <Setup settings={match.settings} update={settings => send({ type: 'configure', settings })} start={start}/>
    case 'roll':
    case 'place': return <RollScreen key={match.turn} {...props}/>
    case 'placed': return <Placed {...props}/>
    case 'debate': return <Debate {...props}/>
    case 'judged': return <Judged {...props}/>
    case 'verdict': return <Verdict {...props}/>
    case 'results': return <Results {...props} again={start}/>
  }
}
