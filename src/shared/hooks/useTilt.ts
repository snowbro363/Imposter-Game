import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

/**
 * Tilt-to-answer for "phone on the forehead" games. The phone is held sideways against the forehead,
 * screen facing the room. Tipping the screen toward the floor reads as `down`, toward the ceiling as
 * `up`. Neutral is calibrated from the first reading after the listener turns on, so a slightly
 * slanted hold still works.
 */

export type TiltDirection = 'down' | 'up'
/** `unsupported`: no DeviceOrientationEvent. `prompt`: iOS needs a tap to ask. */
export type TiltPermission = 'unsupported' | 'prompt' | 'granted' | 'denied'

export interface TiltTracker {
  /** Pitch at rest, in degrees; null until the first reading after calibration. */
  neutral: number | null
  /** False after a tilt fires, until the phone comes back near neutral. */
  armed: boolean
}

export const triggerDegrees = 35
export const rearmDegrees = 15

const toRad = Math.PI / 180

/** Signed difference a − b folded into [−180, 180). */
function angleDiff(a: number, b: number) {
  return ((a - b + 540) % 360) - 180
}

/**
 * Pitch of the screen in degrees: 0 when the screen stands upright facing the room, negative when it
 * tips face-down, positive face-up. Uses the full W3C rotation (Z-X'-Y'') rather than raw gamma, so it
 * stays continuous where gamma flips sign as a sideways phone passes vertical. `screenAngle` is
 * `screen.orientation.angle` (0, 90, 180 or 270), which covers both landscape sides.
 */
export function pitchFromOrientation(beta: number, gamma: number, screenAngle: number): number {
  const b = beta * toRad, g = gamma * toRad, a = screenAngle * toRad
  // World "up" expressed in device coordinates.
  const ux = -Math.cos(b) * Math.sin(g)
  const uy = Math.sin(b)
  const uz = Math.cos(b) * Math.cos(g)
  // Rotate into screen coordinates: how much of "up" points toward the top of the displayed content.
  const screenUp = ux * Math.sin(a) + uy * Math.cos(a)
  return Math.atan2(uz, screenUp) / toRad
}

/**
 * One reading through the threshold state machine. Fires once the pitch passes `trigger` degrees
 * beyond neutral, then waits until it returns within `rearm` degrees before it can fire again.
 */
export function tiltStep(tracker: TiltTracker, pitch: number, trigger = triggerDegrees, rearm = rearmDegrees):
  { tracker: TiltTracker; tilt?: TiltDirection } {
  if (tracker.neutral === null) return { tracker: { neutral: pitch, armed: true } }
  const delta = angleDiff(pitch, tracker.neutral)
  if (tracker.armed && Math.abs(delta) >= trigger)
    return { tracker: { ...tracker, armed: false }, tilt: delta < 0 ? 'down' : 'up' }
  if (!tracker.armed && Math.abs(delta) <= rearm) return { tracker: { ...tracker, armed: true } }
  return { tracker }
}

type OrientationEventClass = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<PermissionState> }

function eventClass(): OrientationEventClass | undefined {
  return typeof window !== 'undefined' && 'DeviceOrientationEvent' in window
    ? window.DeviceOrientationEvent as OrientationEventClass : undefined
}

function screenAngle(): number {
  if (typeof screen !== 'undefined' && screen.orientation) return screen.orientation.angle
  const legacy = (window as { orientation?: unknown }).orientation
  return typeof legacy === 'number' ? (legacy + 360) % 360 : 0
}

// iOS remembers a granted permission for the page's lifetime, so share it across hook instances.
let permission: TiltPermission | undefined
const listeners = new Set<() => void>()

function currentPermission(): TiltPermission {
  if (permission) return permission
  const ctor = eventClass()
  return !ctor ? 'unsupported' : typeof ctor.requestPermission === 'function' ? 'prompt' : 'granted'
}

function setPermission(value: TiltPermission) {
  permission = value
  listeners.forEach(listener => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Ask for motion access. On iOS this must run inside a tap handler: call it first thing in the click,
 * before any await.
 */
export function requestTiltPermission(): Promise<TiltPermission> {
  const ctor = eventClass()
  const state = currentPermission()
  if (!ctor?.requestPermission || state === 'granted' || state === 'unsupported') return Promise.resolve(state)
  return ctor.requestPermission().then(
    result => {
      setPermission(result === 'granted' ? 'granted' : 'denied')
      return currentPermission()
    },
    () => {
      setPermission('denied')
      return 'denied' as const
    })
}

type LockableOrientation = ScreenOrientation & { lock?: (orientation: string) => Promise<void>; unlock?: () => void }

/** Ask the browser to hold landscape. Most browsers refuse outside fullscreen; that is fine. */
export function lockLandscape() {
  try {
    const orientation = screen.orientation as LockableOrientation | undefined
    void orientation?.lock?.('landscape')?.catch(() => {})
  } catch { /* Not supported. */ }
}

export function unlockOrientation() {
  try {
    (screen.orientation as LockableOrientation | undefined)?.unlock?.()
  } catch { /* Not supported or never locked. */ }
}

/**
 * Listen for forehead tilts while `enabled`. Each time it turns on, the next reading becomes neutral.
 * `live` turns true once a real reading arrives; desktops expose the event but never send data.
 */
export function useTilt({ enabled, onTilt }: { enabled: boolean; onTilt: (direction: TiltDirection) => void }) {
  const state = useSyncExternalStore(subscribe, currentPermission, () => 'unsupported' as TiltPermission)
  const [live, setLive] = useState(false)
  const callback = useRef(onTilt)
  useEffect(() => {
    callback.current = onTilt
  })
  const tracker = useRef<TiltTracker>({ neutral: null, armed: true })
  useEffect(() => {
    if (!enabled || state !== 'granted') return
    tracker.current = { neutral: null, armed: true }
    function handle(event: DeviceOrientationEvent) {
      if (event.beta === null || event.gamma === null) return
      setLive(true)
      const step = tiltStep(tracker.current, pitchFromOrientation(event.beta, event.gamma, screenAngle()))
      tracker.current = step.tracker
      if (step.tilt) callback.current(step.tilt)
    }
    window.addEventListener('deviceorientation', handle)
    return () => window.removeEventListener('deviceorientation', handle)
  }, [enabled, state])
  const calibrate = useCallback(() => {
    tracker.current = { neutral: null, armed: true }
  }, [])
  return { supported: state !== 'unsupported', permission: state, live, request: requestTiltPermission, calibrate }
}
