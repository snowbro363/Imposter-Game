import { describe, expect, test } from 'vitest'
import { pitchFromOrientation, tiltStep, type TiltDirection, type TiltTracker } from '../../src/shared/hooks/useTilt'

const close = (value: number, expected: number) => expect(Math.abs(value - expected)).toBeLessThan(.001)

describe('pitchFromOrientation', () => {
  test('upright is zero in portrait and on both landscape sides', () => {
    close(pitchFromOrientation(90, 0, 0), 0)
    // Landscape, top of the phone to the left: the device x axis points up.
    close(pitchFromOrientation(0, -90, 90), 0)
    // Landscape the other way: the device x axis points down.
    close(pitchFromOrientation(0, 90, 270), 0)
  })

  test('face toward the floor is negative, toward the ceiling positive', () => {
    close(pitchFromOrientation(60, 0, 0), 30)
    close(pitchFromOrientation(0, -60, 90), 30)
    // Past vertical the browser flips beta to 180 and gamma's sign; the pitch stays continuous.
    close(pitchFromOrientation(180, 60, 90), -30)
    close(pitchFromOrientation(-180, -60, 270), -30)
    close(pitchFromOrientation(0, 60, 270), 30)
  })
})

describe('tiltStep', () => {
  function feed(pitches: number[], start: TiltTracker = { neutral: null, armed: true }) {
    let tracker = start
    const tilts: (TiltDirection | undefined)[] = []
    for (const pitch of pitches) {
      const step = tiltStep(tracker, pitch)
      tracker = step.tracker
      tilts.push(step.tilt)
    }
    return { tracker, tilts }
  }

  test('the first reading calibrates neutral', () => {
    const { tracker, tilts } = feed([12])
    expect(tracker).toEqual({ neutral: 12, armed: true })
    expect(tilts).toEqual([undefined])
  })

  test('fires past 35° from neutral and re-arms only within 15°', () => {
    const { tilts } = feed([10, -24, -26, -40, -20, -6, 20, 46, 30, 24, 45])
    // relative: 0, -34, -36 (down), -50, -30, -16, +10 (re-armed), +36 (up), +20, +14 (re-armed), +35 (up)
    expect(tilts).toEqual([undefined, undefined, 'down', undefined, undefined, undefined, undefined, 'up', undefined, undefined, 'up'])
  })

  test('angles wrap around ±180', () => {
    const { tilts } = feed([170, -170, -150])
    // relative: 0, +20, +40
    expect(tilts).toEqual([undefined, undefined, 'up'])
  })

  test('custom thresholds', () => {
    expect(tiltStep({ neutral: 0, armed: true }, -21, 20, 5).tilt).toBe('down')
    expect(tiltStep({ neutral: 0, armed: false }, -6, 20, 5).tracker.armed).toBe(false)
    expect(tiltStep({ neutral: 0, armed: false }, -5, 20, 5).tracker.armed).toBe(true)
  })
})
