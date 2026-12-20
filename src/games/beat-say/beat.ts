import { drums, secondsPerBeat } from '../../shared/audio/scheduler'
import { countIn, finalBeat } from './logic'

/**
 * Sakto Beat's own groove, all synthesized: a woodblock count-in, then two bars of kick, snare,
 * off-beat hats and a plucky bass line, and a closing hit.
 */

// Bass line over the eight picture beats (Hz): A A C D | F F G E.
const bass = [110, 110, 130.81, 146.83, 87.31, 87.31, 98, 82.41]

function block(audio: AudioContext, output: AudioNode, at: number, accent: boolean) {
  const tone = audio.createOscillator()
  const env = audio.createGain()
  tone.type = 'triangle'
  tone.frequency.setValueAtTime(accent ? 1760 : 1320, at)
  tone.frequency.exponentialRampToValueAtTime(accent ? 1100 : 880, at + .06)
  env.gain.setValueAtTime(.0001, at)
  env.gain.linearRampToValueAtTime(accent ? .2 : .14, at + .003)
  env.gain.exponentialRampToValueAtTime(.0001, at + .09)
  tone.connect(env).connect(output)
  tone.start(at)
  tone.stop(at + .1)
}

function pluck(audio: AudioContext, output: AudioNode, at: number, hz: number, length: number) {
  const tone = audio.createOscillator()
  const filter = audio.createBiquadFilter()
  const env = audio.createGain()
  tone.type = 'sawtooth'
  tone.frequency.setValueAtTime(hz, at)
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(1400, at)
  filter.frequency.exponentialRampToValueAtTime(220, at + length)
  env.gain.setValueAtTime(.0001, at)
  env.gain.linearRampToValueAtTime(.16, at + .01)
  env.gain.exponentialRampToValueAtTime(.0001, at + length)
  tone.connect(filter).connect(env).connect(output)
  tone.start(at)
  tone.stop(at + length + .02)
}

/** Play beat `index` of a run (0–3 count-in, 4–11 pictures, 12 closing hit) at audio time `at`. */
export function playBeat(audio: AudioContext, output: AudioNode, index: number, at: number, bpm: number) {
  const half = secondsPerBeat(bpm) / 2
  if (index < countIn) {
    block(audio, output, at, index === 0)
    drums.hat(audio, output, at, .06)
    if (index === countIn - 1) drums.hat(audio, output, at + half, .08)
    return
  }
  if (index >= finalBeat) {
    drums.kick(audio, output, at, .6)
    drums.noise(audio, output, at, 1.1, .22, 4500)
    pluck(audio, output, at, 110, .7)
    return
  }
  const step = index - countIn
  if (step % 2 === 0) drums.kick(audio, output, at, .55)
  else {
    drums.snare(audio, output, at, .26)
    drums.noise(audio, output, at + .008, .1, .12, 2600)
  }
  // A pickup kick on the last off-beat of each bar.
  if (step % 4 === 3) drums.kick(audio, output, at + half, .35)
  drums.hat(audio, output, at, .07)
  drums.hat(audio, output, at + half, .11)
  pluck(audio, output, at, bass[step]!, half * 1.6)
}
