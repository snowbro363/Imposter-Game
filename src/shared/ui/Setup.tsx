import type { ReactNode } from 'react'
import { playSound } from '../audio/sounds'
import { usePrefs } from '../prefs'
import { Ghost } from './Background'
import { Button, Icon } from './UI'

/** Building blocks for a game's setup screen. */

type IconName = Parameters<typeof Icon>[0]['name']

/** A labelled row of either/or buttons. */
export function Choice<T extends string | number>({ id, label, icon, options, value, set }: {
  id: string; label: string; icon: IconName; options: readonly (readonly [T, string])[]; value: T; set: (value: T) => void
}) {
  const { muted } = usePrefs()
  return <div className="setting">
    <div className="label" id={id}><Icon name={icon}/>{label}</div>
    <div className="segments" role="group" aria-labelledby={id}>
      {options.map(([option, name]) => <Button key={option} aria-pressed={value === option} onClick={() => {
        playSound('tap', muted)
        set(option)
      }}>{name}</Button>)}
    </div>
  </div>
}

/** The list of names, with add and remove. */
export function PlayersPanel({ players, min, max, change }: {
  players: readonly string[]; min: number; max: number; change: (players: string[]) => void
}) {
  const { muted } = usePrefs()
  const size = players.length
  function add() {
    let number = size + 1
    while (players.some(n => n.trim().toLowerCase() === 'player ' + number)) number++
    playSound('tap', muted)
    change([...players, 'Player ' + number])
  }
  return <section className="panel players">
    <div className="row">
      <h2><Icon name="users" size={24}/>Players</h2>
      <span className="counter">{size} / {max}</span>
    </div>
    <div className="roster">
      {players.map((name, i) => <div className="player" key={i}>
        <Ghost id={i % 12}/>
        <input aria-label={'Player ' + (i + 1) + ' name'} autoComplete="off" maxLength={24}
          placeholder={'Player ' + (i + 1)} onFocus={e => e.currentTarget.select()} value={name}
          onChange={e => change(players.map((n, j) => i === j ? e.target.value : n))}/>
        <Button className="icon" disabled={size <= min} aria-label={'Remove ' + (name || 'player ' + (i + 1))} onClick={() => {
          playSound('tap', muted)
          change(players.filter((_, j) => j !== i))
        }}><Icon name="close" size={18}/></Button>
      </div>)}
    </div>
    <Button className="add" onClick={add} disabled={size >= max}>
      {size < max ? <><Icon name="plus"/> Add player</> : max + ' player limit'}
    </Button>
  </section>
}

/** Toggle chips for picking decks. */
export function DeckPicker({ title, note, decks, selected, change }: {
  title: string; note: ReactNode; decks: readonly { id: string; name: string; emoji: string }[]
  selected: readonly string[]; change: (ids: string[]) => void
}) {
  const { muted } = usePrefs()
  return <section className="panel">
    <div className="row"><h2><Icon name="grids" size={24}/>{title}</h2><p className="note">{note}</p></div>
    <div className="chips two">
      {decks.map(deck => {
        const active = selected.includes(deck.id)
        return <Button key={deck.id} className="chip" aria-pressed={active} onClick={() => {
          playSound('tap', muted)
          change(active ? selected.filter(id => id !== deck.id) : [...selected, deck.id])
        }}>
          <span aria-hidden="true">{deck.emoji}</span>{deck.name}{active && <Icon name="check" size={16}/>}
        </Button>
      })}
    </div>
  </section>
}

export function Launch({ error, start }: { error: string; start: () => void }) {
  return <div className="launch">
    {error && <p className="error" role="alert">{error}</p>}
    <Button className="primary" disabled={!!error} onClick={start}><Icon name="play" size={22}/>Start Game</Button>
  </div>
}

export function Confetti() {
  return <div className="confetti" aria-hidden="true">
    {Array.from({ length: 40 }, (_, i) => <i key={i} style={{ left: i * 61.8 % 100 + '%', animationDelay: i % 9 * .13 + 's' }}/>)}
  </div>
}
