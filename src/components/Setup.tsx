import { useLayoutEffect, useRef, useState } from 'react'
import type { MotionStyle } from 'framer-motion'
import { categories } from '../data/words'
import { playSound } from '../utils/sounds'
import { maxSpies, spyCount, validate } from '../state/gameReducer'
import type { Settings } from '../state/types'
import { Ghost, Mascots, Spark } from './Background'
import { Button, Icon } from './UI'

interface Props {
  settings: Settings
  update: (s: Settings) => void
  start: () => void
}

const presets = ['1', '2', '3', '5', '7', '10']

export function Setup({ settings: s, update, start }: Props) {
  const [expanded, setExpanded] = useState(() => !categories.slice(0, 5).some(c => s.categories.includes(c.id)))
  const [custom, setCustom] = useState(!presets.includes(s.minutes))
  const [tip, setTip] = useState(false)
  function change(patch: Partial<Settings>) {
    const typingName = patch.names?.length === s.names.length
    if (!typingName && !(custom && patch.minutes !== undefined)) playSound('tap', s.muted)
    update({ ...s, ...patch })
  }
  const size = s.names.length
  const roster = useRef<HTMLDivElement>(null)
  const previousSize = useRef(size)
  useLayoutEffect(() => {
    const list = roster.current
    if (list && previousSize.current < size) list.scrollTop = list.scrollHeight
    previousSize.current = size
  }, [size])
  const error = validate(s)
  const all = categories.length === s.categories.length
  function add() {
    let number = size + 1
    while (s.names.some(n => n.trim().toLowerCase() === 'player ' + number)) number++
    change({ names: [...s.names, 'Player ' + number] })
  }
  function remove(i: number) {
    change({ names: s.names.filter((_, index) => index !== i),
      imposters: s.imposters && s.imposters > maxSpies(size - 1) ? null : s.imposters })
  }
  function toggle(id: string) {
    change({ categories: s.categories.includes(id) ? s.categories.filter(c => c !== id) : [...s.categories, id] })
  }
  const hidden = categories.slice(5).filter(c => s.categories.includes(c.id)).length
  return <>
    <div className="hero">
      <div><h1>Game setup <Spark /></h1><p>Gather your crew and set the rules.</p></div>
      <Mascots />
    </div>
    <div className="board">
      <section className="panel players">
        <div className="row">
          <h2><Icon name="users" size={24}/>Players</h2>
          <span className="counter">{size} / 12</span>
        </div>
        <div className="roster" ref={roster}>
          {s.names.map((name, i) => <div className="player" key={i}>
            <Ghost id={i} />
            <input aria-label={'Player ' + (i+1) + ' name'} autoComplete="off" maxLength={24}
              placeholder={'Player ' + (i+1)} onFocus={e => e.currentTarget.select()}
              value={name} onChange={e => change({ names: s.names.map((n, j) => i === j ? e.target.value : n) })}/>
            <Button className="icon" disabled={size === 3} aria-label={'Remove ' + (name || 'player ' + (i+1))} onClick={() => remove(i)}><Icon name="close" size={18}/></Button>
          </div>)}
        </div>
        <Button className="add" onClick={add} disabled={size === 12}>
          {size < 12 ? <><Icon name="plus"/> Add player</> : '12 player limit'}
        </Button>
      </section>
      <div className="options">
        <section className="panel categories">
          <div className="row">
            <h2><Icon name="grids" size={22}/>Categories</h2>
            <div className="links">
              <Button onClick={() => change({ categories: all ? [] : categories.map(c => c.id) })}>{all ? 'Clear all' : 'Select all'}</Button>
              <Button onClick={() => {
                const pool = categories.filter(c => s.categories.length !== 1 || !s.categories.includes(c.id))
                const picked = pool[Math.floor(Math.random()*pool.length)]!
                change({ categories: [picked.id] })
                if (categories.indexOf(picked) >= 5) setExpanded(true)
              }}><Icon name="shuffle" size={16}/>Random</Button>
            </div>
          </div>
          <div className="chips">
            {categories.slice(0, expanded ? undefined : 5).map(c => {
              const selected = s.categories.includes(c.id)
              return <Button key={c.id} aria-pressed={selected} className="chip"
                style={{ '--accent': c.color } as MotionStyle}
                onClick={() => toggle(c.id)}>
                <span aria-hidden="true">{c.emoji}</span>{c.name}
                {selected && <Icon name="check" size={16}/>}
              </Button>
            })}
            <Button className="more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Show less' : '+' + (categories.length - 5) + ' more'}<Icon name="down" size={16}/>
            </Button>
          </div>
          {!expanded && hidden > 0 && <p className="note">{hidden} more selected · {s.categories.length} total</p>}
        </section>
        <section className="panel rules">
          <h2><Icon name="sliders" size={24}/>Round settings</h2>
          <div className="setting">
            <div className="label" id="time"><Icon name="clock"/>Discussion time</div>
            <div className="segments" role="group" aria-labelledby="time">
              {presets.map(m => <Button key={m} aria-pressed={!custom && s.minutes === m} onClick={() => {
                setCustom(false)
                change({ minutes: m })
              }}>{m}m</Button>)}
              <Button aria-pressed={custom} aria-label="Custom minutes" title="Custom minutes" onClick={() => setCustom(true)}><Icon name="edit" size={16}/></Button>
            </div>
          </div>
          {custom && <label className="custom">Custom minutes
            <input type="number" min="1" max="60" inputMode="numeric" value={s.minutes} onChange={e => change({ minutes: e.target.value })}/>
          </label>}
          <div className="setting">
            <div className="label" id="loops"><Icon name="loop"/>Loops
              <Button aria-label="What is a loop?" aria-expanded={tip} onClick={() => setTip(!tip)}><Icon name="help" size={16}/></Button>
            </div>
            <div className="segments" role="group" aria-labelledby="loops">
              {[1,2,3].map(n => <Button key={n} aria-pressed={s.loops === n} onClick={() => change({ loops: n })}>{n}</Button>)}
            </div>
          </div>
          {tip && <p className="note">In one loop, everyone gives one clue in turn.</p>}
          <div className="setting">
            <div><label htmlFor="imposters" className="label"><Icon name="spy"/>Imposters</label>
              <p className="note">Imposters this round: {spyCount(s)}</p>
            </div>
            <div className="select">
              <select id="imposters" value={s.imposters ?? 'auto'} onChange={e => change({ imposters: Number(e.target.value) || null })}>
                <option value="auto">Auto</option>
                {Array.from({ length: maxSpies(size) }, (_, i) => <option value={i+1} key={i}>{i+1}</option>)}
              </select>
              <Icon name="down" size={18}/>
            </div>
          </div>
        </section>
      </div>
    </div>
    <div className="launch">
      {error && <p className="error" role="alert">{error}</p>}
      <Button disabled={!!error} className="primary" onClick={start}><Icon name="play" size={22}/>Start Game</Button>
    </div>
  </>
}
