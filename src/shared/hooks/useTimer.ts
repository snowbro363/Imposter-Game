import { useCallback, useEffect, useRef, useState } from 'react'

import { playSound } from '../audio/sounds'

export function useTimer(seconds: number, muted: boolean, end: () => void) {
  const [total, setTotal] = useState(seconds)
  const [paused, setPaused] = useState(false)
  const [remaining, setRemaining] = useState(seconds * 1000)
  // Set on mount: the countdown starts when the timer first shows.
  const deadline = useRef(0)
  useEffect(() => {
    deadline.current = Date.now() + seconds * 1000
  }, [seconds])
  const left = Math.ceil(remaining / 1000)
  const last = useRef(seconds)
  useEffect(() => {
    if (paused) return
    const interval = window.setInterval(() => setRemaining(Math.max(0, deadline.current - Date.now())), 100)
    return () => clearInterval(interval)
  }, [paused])
  useEffect(() => {
    if (last.current === left) return
    last.current = left
    if (left <= 3) playSound(left === 0 ? 'timeUp' : 'tick', muted)
    if (!left) end()
  }, [left, end, muted])
  const pause = useCallback(() => {
    if (!paused) {
      setRemaining(Math.max(0, deadline.current - Date.now()))
      setPaused(true)
    }
  }, [paused])
  function toggle() {
    playSound('tap', muted)
    if (paused) {
      deadline.current = Date.now() + remaining
      setPaused(false)
    } else pause()
  }
  function extend() {
    playSound('turn', muted)
    deadline.current += 30000
    setRemaining(value => value + 30000)
    setTotal(value => value + 30)
  }
  const expired = () => paused ? remaining <= 0 : Date.now() >= deadline.current
  return { left, fraction: remaining / (total * 1000), toggle, paused, pause, expired, extend }
}
