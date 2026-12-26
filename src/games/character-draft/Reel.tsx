import { useEffect, useEffectEvent, useState } from 'react'
import { playSound } from '../../shared/audio/sounds'
import { usePrefs } from '../../shared/prefs'
import type { Character, Universe } from '../../content/universes/types'
import { Portrait } from './Portrait'

export type Spin = 'idle' | 'spin' | 'stop'

const spinEvery = 80
/** The slow-down after Stop, in milliseconds per face. Later reels take a few more steps to settle. */
export const slowdown = (reel: number) => [...Array.from({ length: reel * 4 }, () => 90), 95, 115, 145, 190, 250, 330]

/**
 * One rolling card. The result is already drawn when it starts to slow down, so the faces flying past
 * are only for show and tapping at the "right" moment cannot steer it. Remount (key) for each roll.
 */
export function Reel({ universe, pool, spin, target, reel = 0, hold = false, onLand }: {
  universe: Universe
  /** Faces to show while rolling, already shuffled. */
  pool: readonly Character[]
  spin: Spin
  /** Where it lands, or what it shows while idle. */
  target?: Character
  reel?: number
  /** Freeze while a dialog covers the game. */
  hold?: boolean
  onLand?: () => void
}) {
  const { muted } = usePrefs()
  const [at, setAt] = useState(reel * 7)
  const [landed, setLanded] = useState(false)
  const advance = useEffectEvent(() => {
    setAt(n => n + 1)
    if (reel === 0 || spin === 'stop') playSound('reel', muted)
  })
  const land = useEffectEvent(() => {
    setLanded(true)
    navigator.vibrate?.(25)
    playSound(target?.tier === 'S' ? 'start' : 'flip', muted)
    onLand?.()
  })
  useEffect(() => {
    if (spin !== 'spin' || hold) return
    const timer = window.setInterval(() => advance(), spinEvery)
    return () => clearInterval(timer)
  }, [spin, hold])
  useEffect(() => {
    if (spin !== 'stop') return
    const steps = slowdown(reel)
    let step = 0
    let timer = 0
    const next = () => {
      if (step >= steps.length) return land()
      advance()
      timer = window.setTimeout(next, steps[step++])
    }
    next()
    return () => clearTimeout(timer)
  }, [spin, reel])

  const rolling = spin !== 'idle' && !landed
  const faces = pool.filter(c => c !== target)
  const shown = rolling ? faces[at % faces.length] : target
  return <span className={'cd-reel' + (rolling ? ' rolling' : shown ? ' landed' : '')} data-tier={rolling ? undefined : shown?.tier}>
    {shown
      ? <span className="cd-face" key={rolling ? at : 'landed'}>
        <Portrait universe={universe} character={shown} large={!rolling}/>
        <span className="cd-name">{shown.name}</span>
      </span>
      : <span className="cd-blank">?</span>}
  </span>
}
