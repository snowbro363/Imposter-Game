import { audioOutput } from '../../shared/audio/sounds'

/** One enveloped oscillator note on the shared output. */
function note(audio: AudioContext, output: AudioNode, type: OscillatorType, hz: number, at: number, length: number,
  peak: number, glideTo = hz) {
  const tone = audio.createOscillator()
  const env = audio.createGain()
  tone.type = type
  tone.frequency.setValueAtTime(hz, at)
  if (glideTo !== hz) tone.frequency.exponentialRampToValueAtTime(glideTo, at + length * .6)
  env.gain.setValueAtTime(.0001, at)
  env.gain.linearRampToValueAtTime(peak, at + .008)
  env.gain.exponentialRampToValueAtTime(.0001, at + length)
  tone.connect(env).connect(output)
  tone.start(at)
  tone.stop(at + length + .02)
}

function play(muted: boolean, build: (audio: AudioContext, output: AudioNode, at: number) => void) {
  if (muted) return
  try {
    const target = audioOutput()
    if (!target) return
    build(target.audio, target.output, target.audio.currentTime + .01)
  } catch { /* A device without usable audio can still play. */ }
}

/**
 * A countdown beat. `step` 3, 2 and 1 are short rising blips; 0 is the bright "Say it!" hit.
 */
export function playCount(step: number, muted: boolean) {
  play(muted, (audio, output, at) => {
    if (step > 0) {
      const hz = [0, 740, 660, 587][step] ?? 660
      note(audio, output, 'square', hz, at, .16, .05)
      note(audio, output, 'sine', hz * 2, at, .12, .04)
      return
    }
    for (const [hz, delay] of [[784, 0], [988, .01], [1175, .02], [1568, .03]] as const)
      note(audio, output, 'triangle', hz, at + delay, .55, .07)
    note(audio, output, 'sine', 196, at, .3, .16, 98)
  })
}

/** The match chime: a quick rising sparkle that lands on a warm chord. */
export function playMatch(muted: boolean) {
  play(muted, (audio, output, at) => {
    const run = [1047, 1319, 1568, 2093, 2637]
    run.forEach((hz, i) => note(audio, output, 'triangle', hz, at + i * .055, .32, .06))
    for (const hz of [523, 659, 784]) note(audio, output, 'sine', hz, at + .26, 1.1, .07)
    for (let i = 0; i < 6; i++) note(audio, output, 'sine', 3136 + i * 220, at + .3 + i * .07, .18, .02)
  })
}

/** Out of tries: a soft falling two-note sigh. */
export function playMiss(muted: boolean) {
  play(muted, (audio, output, at) => {
    note(audio, output, 'triangle', 440, at, .3, .07, 392)
    note(audio, output, 'triangle', 349, at + .22, .5, .07, 262)
  })
}
