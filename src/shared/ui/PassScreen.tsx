import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { playSound } from '../audio/sounds'
import { usePrefs } from '../prefs'
import { Ghost } from './Background'
import { Button, Icon } from './UI'

/**
 * "Pass the phone to X" with a tap-to-flip secret card. The secret is only rendered while the card
 * is open, so hidden cards hold no secret text in the DOM. Leaving the tab or app hides it again.
 * Remount (key) per player so every player starts with a closed card.
 */
export function PassScreen({ eyebrow, player, ghost, secret, done, doneLabel = 'Got it, hide' }: {
  eyebrow?: ReactNode
  player: string
  ghost: number
  /** Rendered only while the card is open. */
  secret: () => ReactNode
  done: () => void
  doneLabel?: string
}) {
  const { muted } = usePrefs()
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(false)
  // Ignore a tap carried over from the previous screen.
  const ready = useRef(0)
  useEffect(() => {
    ready.current = Date.now() + 300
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
    playSound(open ? 'hide' : 'flip', muted)
    setOpen(!open)
    setSeen(true)
    if (!open) navigator.vibrate?.(20)
  }
  return <>
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h1>Pass the phone to<br/><strong>{player}</strong></h1>
    <p>Make sure only you can see the screen.</p>
    <div className="perspective">
      <Button className="role" onContextMenu={e => e.preventDefault()} onClick={flip} aria-expanded={open}>
        {open ? <motion.span className="secret" initial={{ rotateY: -80 }} animate={{ rotateY: 0 }}
          transition={{ duration: .24 }} aria-live="polite">
          {secret()}
          <small>Tap to hide</small>
        </motion.span> : <><Ghost id={ghost}/><span><Icon name="lock"/>Tap to reveal</span></>}
      </Button>
    </div>
    {seen && <Button className="primary" onClick={() => { setOpen(false); done() }}>{doneLabel} <Icon name="arrow"/></Button>}
  </>
}
