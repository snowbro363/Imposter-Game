import { useRef, type Dispatch, type KeyboardEvent, type PointerEvent, type SetStateAction } from 'react'
import { bands, clamp, dial, pointToValue, valueToPoint, type Spectrum } from './logic'

const W = 240
const H = 132
const { cx, cy, r } = dial

const at = (value: number, radius: number) => {
  const p = valueToPoint(value, radius)
  return p.x.toFixed(2) + ' ' + p.y.toFixed(2)
}

/** A wedge from the center out to the rim, covering dial values `from`–`to`. */
function wedge(from: number, to: number) {
  const a = Math.max(0, from)
  const b = Math.min(100, to)
  return 'M' + cx + ' ' + cy + 'L' + at(a, r) + 'A' + r + ' ' + r + ' 0 0 1 ' + at(b, r) + 'Z'
}

const bandClass = ['sk-bull', 'sk-near', 'sk-outer']

/** The scoring bands around `target`, widest first so the bullseye sits on top. */
function Bands({ target, grow }: { target: number; grow?: boolean }) {
  const labels: { value: number; points: number }[] = []
  bands.forEach((band, i) => {
    const inner = i ? bands[i - 1]!.reach : 0
    if (!i) labels.push({ value: target, points: band.points })
    else for (const side of [-1, 1]) labels.push({ value: target + side * (inner + band.reach) / 2, points: band.points })
  })
  return <g className={'sk-bands' + (grow ? ' sk-grow' : '')}>
    {[...bands].reverse().map((band, i) =>
      <path key={band.points} className={bandClass[bands.length - 1 - i]} d={wedge(target - band.reach, target + band.reach)}/>)}
    {labels.filter(l => l.value >= 1.5 && l.value <= 98.5).map((l, i) => {
      const p = valueToPoint(l.value, r - 15)
      return <text key={i} x={p.x} y={p.y} className={'sk-band-label p' + l.points}>{l.points}</text>
    })}
    <path className="sk-target" d={'M' + cx + ' ' + cy + 'L' + at(target, r + 3)}/>
  </g>
}

function Needle({ value }: { value: number }) {
  const tip = valueToPoint(value, r - 6)
  const grip = valueToPoint(value, r - 26)
  return <g className="sk-needle">
    <line x1={cx} y1={cy} x2={tip.x} y2={tip.y}/>
    <circle className="sk-grip" cx={grip.x} cy={grip.y} r="10"/>
    <circle className="sk-hub" cx={cx} cy={cy} r="9"/>
  </g>
}

const ticks = Array.from({ length: 21 }, (_, i) => i * 5)

/**
 * The half-moon scale. Shows the scoring bands when given a `target`, and the needle when given a
 * `needle`. With `onNeedle` the needle can be dragged with a finger or mouse, or moved with the arrow
 * keys: it is a slider.
 */
export function Dial({ card, target, needle, onNeedle, grow }: {
  card: Spectrum
  target?: number
  needle?: number
  /** A state setter: takes a value, or an update from the latest value (so fast key repeats add up). */
  onNeedle?: Dispatch<SetStateAction<number>>
  /** Animate the bands in, for the reveal. */
  grow?: boolean
}) {
  const dragging = useRef(false)
  const [left, right] = card
  function valueAt(e: PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return undefined
    return { x: (e.clientX - rect.left) / rect.width * W, y: (e.clientY - rect.top) / rect.height * H }
  }
  function down(e: PointerEvent<SVGSVGElement>) {
    const point = valueAt(e)
    // Ignore presses below the hub, where the half-moon has no face.
    if (!onNeedle || !point || point.y > cy + 4) return
    // No text selection or scrolling while dragging, but keep focus so arrow keys work next.
    e.preventDefault()
    e.currentTarget.focus({ preventScroll: true })
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragging.current = true
    onNeedle(pointToValue(point.x, point.y))
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    const point = valueAt(e)
    if (!dragging.current || !onNeedle || !point) return
    const value = pointToValue(point.x, point.y)
    // A light tick each time the needle crosses a mark of ten.
    if (needle !== undefined && Math.floor(value / 10) !== Math.floor(needle / 10)) navigator.vibrate?.(6)
    onNeedle(value)
  }
  function up(e: PointerEvent<SVGSVGElement>) {
    dragging.current = false
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }
  function key(e: KeyboardEvent<SVGSVGElement>) {
    if (!onNeedle || needle === undefined) return
    const steps: Record<string, number> = {
      ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10, Home: -100, End: 100,
    }
    const step = steps[e.key]
    if (step === undefined) return
    e.preventDefault()
    onNeedle(value => clamp(value + step))
  }
  const lean = (v: number) => v < 45 ? ', toward ' + left : v > 55 ? ', toward ' + right : ', middle'
  const slider = onNeedle && needle !== undefined ? {
    role: 'slider', tabIndex: 0, 'aria-label': 'Needle, from ' + left + ' to ' + right,
    'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': needle,
    'aria-valuetext': needle + lean(needle), 'aria-orientation': 'horizontal' as const,
    onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up, onKeyDown: key,
  } : {
    role: 'img',
    'aria-label': (target !== undefined ? 'Target at ' + target : 'Needle at ' + needle) + ' on a scale from ' + left + ' to ' + right,
  }
  return <span className={'sk-dial' + (onNeedle ? ' live' : '')}>
    <svg viewBox={'0 0 ' + W + ' ' + H} {...slider}>
      <defs>
        <radialGradient id="sk-face" cx=".5" cy="1" r="1">
          <stop offset=".1" stopColor="#3b2a78"/><stop offset=".8" stopColor="#1d1840"/><stop offset="1" stopColor="#151231"/>
        </radialGradient>
      </defs>
      <path className="sk-face" d={'M' + (cx - r) + ' ' + cy + 'A' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + cy + 'Z'}/>
      {target !== undefined && <Bands target={target} grow={grow}/>}
      <g className="sk-ticks">
        {ticks.map(v => <path key={v} d={'M' + at(v, r - (v % 50 ? 4 : 9)) + 'L' + at(v, r)}/>)}
      </g>
      <path className="sk-rim" d={'M' + (cx - r) + ' ' + cy + 'A' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + cy}/>
      {needle !== undefined && <Needle value={needle}/>}
    </svg>
    <span className="sk-ends" aria-hidden="true"><span>{left}</span><span>{right}</span></span>
  </span>
}
