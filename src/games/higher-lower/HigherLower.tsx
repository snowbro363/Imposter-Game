import { useEffect, useRef, useState, type Dispatch } from 'react'
import { animate, motion, useReducedMotion } from 'motion/react'
import type { NumberDeck, NumberItem } from '../../content/prompts/higher-lower'
import { playSound } from '../../shared/audio/sounds'
import { useWakeLock } from '../../shared/hooks/useWakeLock'
import { readHistory, writeHistory } from '../../shared/lib/bag'
import { joinNames } from '../../shared/lib/players'
import { secureRandom } from '../../shared/lib/rng'
import { usePrefs } from '../../shared/prefs'
import { AdultToggle } from '../../shared/ui/AdultToggle'
import { Spark } from '../../shared/ui/Background'
import { Choice, Confetti, DeckPicker, Launch, PlayersPanel } from '../../shared/ui/Setup'
import { Button, Icon } from '../../shared/ui/UI'
import { Portrait } from '../character-draft/Portrait'
import { HigherLowerArt } from './Art'
import { deckOf, format, itemOf, universeFor, visibleDecks } from './decks'
import { active, activeDecks, betOptions, drawCard, isHigher, lifeOptions, modeOf, modes, newMatch, nextPlayer, playerLimits, settingsError,
  stakes, standings, streakCap, turnOptions, winners, type Action, type Card, type Match, type Settings } from './logic'

interface Props { match: Match; send: Dispatch<Action>; home: () => void }

const historyKey = 'higher-lower.recent'
/** How many recently shown items stay less likely across games. */
const remember = 160

function KeepAwake() {
  useWakeLock()
  return null
}

/** Draw a card and remember it for later games. */
function useDeal() {
  const { adultContent } = usePrefs()
  return (match: Match): Card | undefined => {
    const recent = readHistory(historyKey)
    const card = drawCard(match, activeDecks(match.settings, adultContent), secureRandom, recent)
    if (card) {
      const shown = [card.deck + '/' + card.left, card.deck + '/' + card.right]
      writeHistory(historyKey, [...recent.filter(id => !shown.includes(id)), ...shown].slice(-remember))
    }
    return card
  }
}

function Setup({ settings: s, update, start }: { settings: Settings; update: (s: Settings) => void; start: () => void }) {
  const { muted, adultContent } = usePrefs()
  const change = (patch: Partial<Settings>) => update({ ...s, ...patch })
  const on = activeDecks(s, adultContent)
  const error = settingsError(s) || (on.length ? '' : 'Choose at least one deck.')
  return <>
    <div className="hero hl-hero">
      <div><h1>Higher or Lower <Spark/></h1><p>One number showing, one hidden. Trust your gut.</p></div>
      <HigherLowerArt/>
    </div>
    <div className="board">
      <PlayersPanel players={s.players} min={playerLimits[0]} max={playerLimits[1]} change={players => change({ players })}/>
      <div className="options">
        <section className="panel rules">
          <h2><Icon name="sliders" size={24}/>Mode</h2>
          <div className="hl-modes" role="group" aria-label="Mode">
            {modes.map(m => <Button key={m.id} className="chip" aria-pressed={s.mode === m.id} onClick={() => {
              playSound('tap', muted)
              change({ mode: m.id })
            }}><span aria-hidden="true">{m.emoji}</span>{m.name}</Button>)}
          </div>
          <p className="note">{modeOf(s.mode).note}</p>
          {s.mode === 'streak' && <Choice id="hl-turns" label="Turns each" icon="loop" value={s.turns} set={turns => change({ turns })}
            options={turnOptions.map(n => [n, String(n)] as const)}/>}
          {s.mode === 'survival' && <Choice id="hl-lives" label="Lives" icon="loop" value={s.lives} set={lives => change({ lives })}
            options={lifeOptions.map(n => [n, String(n)] as const)}/>}
          {s.mode === 'betting' && <Choice id="hl-bets" label="Guesses each" icon="loop" value={s.bets} set={bets => change({ bets })}
            options={betOptions.map(n => [n, String(n)] as const)}/>}
          <AdultToggle label="18+ deck"/>
        </section>
        <DeckPicker title="Decks" note={on.reduce((n, d) => n + d.items.length, 0) + ' cards'} decks={visibleDecks(adultContent)}
          selected={s.decks} change={ids => change({ decks: ids })}/>
      </div>
    </div>
    <Launch error={error} start={start}/>
  </>
}

/** Counts up (or down) to the hidden number. */
function Reveal({ from, to, unit, done }: { from: number; to: number; unit: NumberDeck['unit']; done: () => void }) {
  const text = useRef<HTMLSpanElement>(null)
  const still = useReducedMotion()
  const finish = useRef(done)
  useEffect(() => {
    if (still) {
      finish.current()
      return
    }
    const run = animate(from, to, {
      duration: 1.1, ease: [.2, .7, .2, 1],
      onUpdate: value => { if (text.current) text.current.textContent = format(value, unit) },
      onComplete: () => {
        if (text.current) text.current.textContent = format(to, unit)
        finish.current()
      },
    })
    return () => run.stop()
  }, [from, to, unit, still])
  // The real value is there for screen readers and with no animation.
  return <b className="hl-value" aria-label={format(to, unit)}><span ref={text} aria-hidden="true">{format(to, unit)}</span></b>
}

function Face({ deck, item, children, state }: { deck: NumberDeck; item: NumberItem; children: React.ReactNode; state?: string }) {
  const universe = universeFor(deck)
  const character = universe?.characters.find(c => c.id === item.id)
  return <div className={'hl-card' + (state ? ' ' + state : '')}>
    {universe && character ? <span className="hl-picture"><Portrait universe={universe} character={character} large/></span>
      : <span className="hl-emoji" aria-hidden="true">{item.emoji ?? deck.emoji}</span>}
    <span className="hl-text"><span className="hl-name">{item.name}</span>{children}</span>
  </div>
}

function Status({ match }: { match: Match }) {
  const { mode, players } = match.settings
  if (mode === 'streak') return players.length > 1 || match.best[0] ? <p className="hl-status">
    Streak <b>{match.run}</b> · Best {Math.max(...match.best)}</p> : <p className="hl-status">Streak <b>{match.run}</b></p>
  return <ul className="hl-table">{players.map((name, i) => <li key={i} className={(i === match.player ? 'now' : '') + (active(match, i) || (match.settings.mode === 'betting' && match.bank[i]) ? '' : ' out')}>
    {name} <b>{mode === 'survival' ? (match.lives[i] ? '❤️'.repeat(match.lives[i]!) : '💀') : match.bank[i]}</b>
  </li>)}</ul>
}

function Play({ match, send }: Props) {
  const { muted } = usePrefs()
  const deal = useDeal()
  const card = match.card!
  const { mode, players } = match.settings
  const deck = deckOf(card.deck)!
  const left = itemOf(deck, card.left)
  const right = itemOf(deck, card.right)
  const bank = match.bank[match.player]!
  const revealed = match.phase === 'reveal'
  const [bet, setBet] = useState(Math.min(stakes[0]!, bank))
  const [counted, setCounted] = useState(false)
  const last = match.last
  const following = revealed ? nextPlayer(match) : undefined

  function guess(higher: boolean) {
    playSound('vote', muted)
    send({ type: 'guess', higher, bet })
  }
  function next() {
    const card = following === undefined ? undefined : deal(match)
    playSound(card ? 'turn' : 'crew', muted)
    send({ type: 'next', card })
  }
  const verdict = !last ? '' : mode === 'streak' ? (last.correct ? match.run >= streakCap ? `${streakCap} in a row. Get a life.` : `Streak: ${match.run}` : `Streak over at ${match.run}`)
    : mode === 'survival' ? (last.correct ? 'You live. For now.' : match.lives[match.player] ? 'You lose a life' : 'You’re dead')
    : last.correct ? `+${last.bet} points` : bank ? `−${last.bet} points` : 'Broke. You’re out.'
  const label = following === undefined ? 'See the results' : following === match.player && last?.correct ? 'Keep going'
    : following === match.player ? 'Next card' : 'Pass to ' + players[following]

  return <>
    <KeepAwake/>
    <p className="eyebrow">{deck.emoji} {deck.name}</p>
    <h1><strong>{players[match.player]}</strong></h1>
    <Status match={match}/>
    <p className="hl-ask">{deck.ask}</p>
    <div className="hl-cards">
      <Face deck={deck} item={left}><b className="hl-value">{format(left.value, deck.unit)}</b></Face>
      <span className="hl-vs" aria-hidden="true">VS</span>
      <Face deck={deck} item={right} state={counted && last ? (last.correct ? 'right' : 'wrong') : undefined}>
        {revealed ? <Reveal from={left.value} to={right.value} unit={deck.unit} done={() => {
          setCounted(true)
          playSound(last?.correct ? 'flip' : 'suspense', muted)
          if (!last?.correct) navigator.vibrate?.(80)
        }}/> : <b className="hl-value hidden" aria-label="Hidden number">?</b>}
      </Face>
    </div>
    {!revealed && <>
      {mode === 'betting' && <div className="hl-bets" role="group" aria-label="Bet">
        {[...stakes.filter(n => n < bank), bank].map((n, i, all) => <Button key={n} aria-pressed={bet === n} onClick={() => {
          playSound('tap', muted)
          setBet(n)
        }}>{i === all.length - 1 ? `All in (${n})` : n}</Button>)}
      </div>}
      <div className="hl-guess">
        <Button className="hl-more" onClick={() => guess(true)}><span aria-hidden="true">▲</span>{deck.more}</Button>
        <Button className="hl-less" onClick={() => guess(false)}><span aria-hidden="true">▼</span>{deck.less}</Button>
      </div>
    </>}
    <div aria-live="polite" className="hl-outcome">
      {counted && last && <motion.div initial={{ scale: .8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <h2 className={last.correct ? 'right' : 'wrong'}>{last.correct ? 'Correct!' : `Nope. ${isHigher(card) ? deck.more : deck.less}.`}</h2>
        <p>{verdict}</p>
        <Button className="primary" onClick={next}>{label} <Icon name="arrow"/></Button>
      </motion.div>}
    </div>
  </>
}

function Results({ match, send, home, again }: Props & { again: () => void }) {
  const { mode, players } = match.settings
  const table = standings(match)
  const won = winners(match)
  const solo = players.length === 1
  const unit = (n: number) => mode === 'streak' ? n + ' in a row' : mode === 'survival' ? (n ? n + (n === 1 ? ' life left' : ' lives left') : 'dead') : n + ' points'
  return <>
    {won.length > 0 && <Confetti/>}
    <p className="eyebrow">{modeOf(mode).name} · Results</p>
    <h1>{solo ? unit(table[0]!.score) : !won.length ? 'Everybody loses' : joinNames(won.map(i => players[i]!)) + (won.length > 1 ? ' tie!' : ' wins!')}</h1>
    <ol className="hl-results">{table.map((row, i) => <li key={row.player} className={won.includes(row.player) ? 'won' : ''}>
      <span>{i + 1}</span><b>{players[row.player]}</b><span>{unit(row.score)}<small>{row.right} right</small></span>
    </li>)}</ol>
    <Button className="primary" onClick={again}><Icon name="loop"/>Play again</Button>
    <Button className="text" onClick={() => send({ type: 'setup' })}>Change setup</Button>
    <Button className="text" onClick={home}>Choose a game</Button>
  </>
}

export function HigherLower(props: Props) {
  const { match, send } = props
  const { muted } = usePrefs()
  const deal = useDeal()
  function start() {
    const card = deal(newMatch(match.settings))
    if (!card) return
    playSound('start', muted)
    send({ type: 'start', card })
  }
  switch (match.phase) {
    case 'setup': return <Setup settings={match.settings} update={settings => send({ type: 'configure', settings })} start={start}/>
    case 'guess':
    case 'reveal': return <Play key={match.phase === 'guess' ? match.played : match.played - 1} {...props}/>
    case 'results': return <Results {...props} again={start}/>
  }
}
