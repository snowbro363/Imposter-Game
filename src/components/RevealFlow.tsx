import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { categories } from '../data/words'
import { playSound } from '../utils/sounds'
import type { Game } from '../state/types'
import { Ghost } from './Background'
import { Button, Icon } from './UI'

export function RevealFlow({ game, next }: { game: Game; next: () => void }) {
  const { turn, settings, deal } = game
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(false)
  const ready = useRef(Date.now() + 300)
  const spy = deal.spies.includes(turn)
  const category = categories.find(c => c.id === deal.category)!
  useEffect(() => {
    const hide = () => setOpen(false)
    window.addEventListener('blur', hide)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('blur', hide)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])
  function flip() {
    if (!open && Date.now() < ready.current) return
    ready.current = Date.now() + 380
    playSound(open ? 'hide' : 'flip', settings.muted)
    setOpen(!open)
    setSeen(true)
    if (!open) navigator.vibrate?.(20)
  }
  return <>
    <p className="eyebrow">Player {turn+1} of {settings.names.length}</p>
    <h1>Pass the phone to<br/><strong>{settings.names[turn]}</strong></h1>
    <p>Make sure only you can see the screen.</p>
    <div className="perspective">
      <Button className="role" onContextMenu={e => e.preventDefault()} onClick={flip}
        aria-expanded={open}>
        {open ? <motion.span className="secret" initial={{ rotateY: -80 }} animate={{ rotateY: 0 }}
          transition={{ duration: .24 }} aria-live="polite">
          <span className="category">{category.emoji} {category.name}</span>
          {spy ? <><b className="danger">You are the IMPOSTER</b><span>Hint · {deal.secret.hint}</span></> :
            <><span>Your secret word</span><b>{deal.secret.word}</b></>}
          <small>Tap to hide</small>
        </motion.span> : <><Ghost id={turn}/><span><Icon name="lock"/>Tap to reveal</span></>}
      </Button>
    </div>
    {seen && <Button className="primary" onClick={() => { setOpen(false); next() }}>Got it, hide <Icon name="arrow"/></Button>}
  </>
}
