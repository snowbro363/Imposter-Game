import { drums, startBeatLoop, type BeatLoop } from '../../shared/audio/scheduler'
import { audioOutput } from '../../shared/audio/sounds'
import { tickBpm } from './logic'

/** One clock tick: a short wooden click, alternating tick and tock, with a hiss near the end. */
function tick(audio: AudioContext, output: AudioNode, at: number, index: number, burned: number) {
  const tone = audio.createOscillator()
  const env = audio.createGain()
  tone.type = 'triangle'
  tone.frequency.setValueAtTime(index % 2 ? 1180 : 1560, at)
  tone.frequency.exponentialRampToValueAtTime(index % 2 ? 760 : 980, at + .05)
  env.gain.setValueAtTime(.0001, at)
  env.gain.linearRampToValueAtTime(.16, at + .003)
  env.gain.exponentialRampToValueAtTime(.0001, at + .07)
  tone.connect(env).connect(output)
  tone.start(at)
  tone.stop(at + .08)
  drums.hat(audio, output, at, .05 + burned * .07)
  if (burned > .7 && index % 2 === 0) drums.kick(audio, output, at, .18)
}

/**
 * Start the fuse's tick loop. `burned` reports how much of the fuse is gone (0–1); call `update` as
 * it changes to speed the ticks up.
 */
export function startFuseTicks(burned: () => number): { update: () => void; stop: () => void } {
  let loop: BeatLoop | undefined
  try {
    loop = startBeatLoop({
      bpm: tickBpm(burned()),
      onBeat: (index, time, audio, output) => {
        if (audio && output) tick(audio, output, time, index, burned())
      },
    })
  } catch { /* No audio: the game still plays silently. */ }
  return {
    update: () => loop?.setBpm(tickBpm(burned())),
    stop: () => loop?.stop(),
  }
}

/** A synthesized explosion: a deep thump, a wide noise blast and crackle. */
export function playExplosion(muted: boolean) {
  if (muted) return
  try {
    const target = audioOutput()
    if (!target) return
    const { audio, output } = target
    const at = audio.currentTime + .01
    const thump = audio.createOscillator()
    const env = audio.createGain()
    thump.type = 'sine'
    thump.frequency.setValueAtTime(130, at)
    thump.frequency.exponentialRampToValueAtTime(26, at + .9)
    env.gain.setValueAtTime(.95, at)
    env.gain.exponentialRampToValueAtTime(.001, at + 1.2)
    thump.connect(env).connect(output)
    thump.start(at)
    thump.stop(at + 1.25)
    drums.kick(audio, output, at, .9)
    drums.noise(audio, output, at, 1.6, .75, 30)
    drums.noise(audio, output, at + .03, .5, .4, 900)
    for (let i = 0; i < 9; i++) drums.noise(audio, output, at + .12 + i * .09 + Math.random() * .06, .05, .18, 2500)
  } catch { /* A device without usable audio can still play. */ }
}
