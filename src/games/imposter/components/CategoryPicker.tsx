import { useState } from 'react'
import type { MotionStyle } from 'motion/react'
import { categoryGroups, visibleCategories } from '../../../content/words'
import { usePrefs } from '../../../shared/prefs'
import { randomInt } from '../../../shared/lib/rng'
import type { Category } from '../logic/types'
import { Button, Icon, Modal } from '../../../shared/ui/UI'

const featured = ['animals', 'food', 'movies', 'games', 'music']

interface Props {
  selected: string[]
  onChange: (ids: string[]) => void
}

export function CategoryPicker({ selected, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const { adultContent } = usePrefs()
  // 18+ categories stay out of the picker, Select all and Random until the shared gate is on.
  const categories = visibleCategories(adultContent)
  const allIds = categories.map(c => c.id)
  const groups = categoryGroups.map(g => ({ ...g, categories: g.categories.filter(c => categories.includes(c)) }))
    .filter(g => g.categories.length)
  const chosen = categories.filter(c => selected.includes(c.id))
  const wordCount = chosen.reduce((sum, c) => sum + c.words.length, 0)
  const summary = chosen.length + ' selected · ' + wordCount.toLocaleString('en') + ' words'
  // Keep the familiar shortcuts in place unless a selection from the full list needs a slot.
  const extra = chosen.filter(c => !featured.includes(c.id))
  const shortcuts = featured.map(id => categories.find(c => c.id === id)!)
  const preview = extra.length
    ? [...chosen, ...shortcuts.filter(c => !selected.includes(c.id))].slice(0, 5)
    : shortcuts

  function random() {
    const pool = categories.filter(c => selected.length !== 1 || c.id !== selected[0])
    onChange([pool[randomInt(pool.length)]!.id])
  }

  function toggle(ids: string[]) {
    const clear = ids.every(id => selected.includes(id))
    onChange(clear ? selected.filter(id => !ids.includes(id)) : [...new Set([...selected, ...ids])])
  }

  function chip(c: Category) {
    const active = selected.includes(c.id)
    return <Button key={c.id} aria-pressed={active} className="chip"
      style={{ '--accent': c.color } as MotionStyle} onClick={() => toggle([c.id])}>
      <span aria-hidden="true">{c.emoji}</span>{c.name}
      {active && <Icon name="check" size={16}/>}
    </Button>
  }

  return <section className="panel categories">
    <div className="row">
      <h2><Icon name="grids" size={22}/>Categories</h2>
      <div className="links">
        <Button onClick={() => toggle(allIds)}>{chosen.length === categories.length ? 'Clear all' : 'Select all'}</Button>
        <Button onClick={random}><Icon name="shuffle" size={16}/>Random</Button>
      </div>
    </div>
    <div className="chips">
      {preview.map(chip)}
      <Button className="more" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Browse all <Icon name="grids" size={15}/>
      </Button>
    </div>
    <p className="note" aria-live="polite">{summary}</p>
    {open && <Modal className="library" title="All categories" close={() => setOpen(false)}>
      <div className="library-list">
        {groups.map(group => {
          const ids = group.categories.map(c => c.id)
          const full = ids.every(id => selected.includes(id))
          return <section key={group.name} aria-label={group.name}>
            <div className="row">
              <h3>{group.name}</h3>
              <Button aria-label={(full ? 'Clear ' : 'Select ') + group.name} onClick={() => toggle(ids)}>
                {full ? 'Clear group' : 'Select group'}
              </Button>
            </div>
            <div className="chips">{group.categories.map(chip)}</div>
          </section>
        })}
      </div>
      <div className="library-footer row">
        <div>
          <p aria-live="polite">{chosen.length ? summary : 'Choose a category'}</p>
          <Button onClick={() => onChange(chosen.length ? [] : allIds)}>{chosen.length ? 'Clear all' : 'Select all'}</Button>
        </div>
        <Button className="primary" disabled={!chosen.length} onClick={() => setOpen(false)}>Done</Button>
      </div>
    </Modal>}
  </section>
}
