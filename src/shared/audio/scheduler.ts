import { audioOutput } from './sounds'

/**
 * Look-ahead beat scheduler. A coarse JS timer wakes every `interval` ms and books every beat that
 * falls within the next `lookahead` seconds on the AudioContext clock, so audio stays on time even
 * when the main thread stutters. Visuals should read `now()` each animation frame and compare with
 * the beat times passed to `onBeat`, rather than relying on when the callback runs.
 */

/** Seconds per beat at a tempo. */
export const secondsPerBeat = (bpm: number) => 60 / bpm

/** Times of every beat in [from, until) for a loop that started at `start`. Pure, for tests. */
export function beatTimes(start: number, bpm: number, from: number, until: number): { index: number; time: number }[] {
  const step = secondsPerBeat(bpm)
  const first = Math.max(0, Math.ceil((from - start) / step - 1e-9))
  const out: { index: number; time: number }[] = []
  for (let index = first; start + index * step < until; index++) out.push({ index, time: start + index * step })
  return out
}

export interface BeatLoop {
  /** Current AudioContext time in seconds (or a performance clock fallback). */
  now: () => number
  /** Change tempo from the next unscheduled beat onward. */
  setBpm: (bpm: number) => void
  stop: () => void
}

export interface LoopOptions {
  bpm: number
  /** Called once per beat, ahead of time, with the exact audio time the beat lands. */
  onBeat: (index: number, time: number, audio: AudioContext | undefined, output: AudioNode | undefined) => void
  /** Seconds to wait before beat 0. */
  delay?: number
  lookahead?: number
  interval?: number
}

export function startBeatLoop({ bpm, onBeat, delay = .1, lookahead = .12, interval = 25 }: LoopOptions): BeatLoop {
  const target = audioOutput()
  const clock = target ? () => target.audio.currentTime : () => performance.now() / 1000
  let tempo = bpm
  let nextTime = clock() + delay
  let index = 0
  function tick() {
    const horizon = clock() + lookahead
    while (nextTime < horizon) {
      onBeat(index, nextTime, target?.audio, target?.output)
      index++
      nextTime += secondsPerBeat(tempo)
    }
  }
  tick()
  const timer = window.setInterval(tick, interval)
  return {
    now: clock,
    setBpm: value => { tempo = value },
    stop: () => clearInterval(timer),
  }
}

/** Synth drums for original beats: no samples, so nothing to license or download. */
export const drums = {
  kick(audio: AudioContext, output: AudioNode, at: number, gain = .5) {
    const tone = audio.createOscillator()
    const env = audio.createGain()
    tone.frequency.setValueAtTime(150, at)
    tone.frequency.exponentialRampToValueAtTime(45, at + .12)
    env.gain.setValueAtTime(gain, at)
    env.gain.exponentialRampToValueAtTime(.001, at + .3)
    tone.connect(env).connect(output)
    tone.start(at)
    tone.stop(at + .32)
  },
  noise(audio: AudioContext, output: AudioNode, at: number, length: number, gain: number, highpass: number) {
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const source = audio.createBufferSource()
    source.buffer = buffer
    const filter = audio.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = highpass
    const env = audio.createGain()
    env.gain.setValueAtTime(gain, at)
    env.gain.exponentialRampToValueAtTime(.001, at + length)
    source.connect(filter).connect(env).connect(output)
    source.start(at)
    source.stop(at + length)
  },
  snare(audio: AudioContext, output: AudioNode, at: number, gain = .28) {
    drums.noise(audio, output, at, .18, gain, 1200)
  },
  hat(audio: AudioContext, output: AudioNode, at: number, gain = .1) {
    drums.noise(audio, output, at, .05, gain, 7000)
  },
}
