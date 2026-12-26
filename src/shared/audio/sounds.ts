// Frequency, offset and length (seconds), optional pitch glide and peak gain.
type Note = [hz: number, delay: number, duration: number, glideTo?: number, peak?: number]

const cues = {
  tap: [[490, 0, .08, 720, .045]],
  start: [[392, 0, .19], [523, .075, .24], [784, .16, .36]],
  flip: [[290, 0, .12, 670], [880, .065, .16, 990, .035]],
  hide: [[520, 0, .13, 235, .06]],
  turn: [[587, 0, .14], [784, .055, .16, 784, .04]],
  vote: [[330, 0, .09, 240], [660, .075, .18]],
  tick: [[590, 0, .18]],
  reel: [[760, 0, .035, 560, .03]],
  timeUp: [[880, 0, .25], [880, .18, .55]],
  suspense: [[294, 0, .34, 220], [311, .11, .45, 233]],
  crew: [[523, 0, .25], [659, .09, .25], [784, .18, .3], [1047, .31, .62], [784, .31, .52]],
  imposters: [[622, 0, .22], [587, .1, .24], [440, .2, .26], [294, .34, .62], [349, .34, .54]],
} satisfies Record<string, Note[]>

let audio: AudioContext | undefined
let output: GainNode | undefined

export function stopSounds() {
  // Fade even scheduled notes, and use a fresh output when unmuted.
  if (!audio || !output) return
  output.gain.linearRampToValueAtTime(0, audio.currentTime + .01)
  output = undefined
}

export type Cue = keyof typeof cues

/**
 * The shared AudioContext and master output, created on first use. Returns undefined where Web Audio
 * is missing. Call from a user gesture the first time so browsers allow playback.
 */
export function audioOutput(): { audio: AudioContext; output: GainNode } | undefined {
  if (typeof AudioContext === 'undefined') return undefined
  if (!audio || audio.state === 'closed') {
    audio = new AudioContext()
    output = undefined
  }
  if (audio.state !== 'running') void audio.resume().catch(() => {})
  if (!output) {
    output = audio.createGain()
    output.connect(audio.destination)
  }
  return { audio, output }
}

export function playSound(cue: Cue, muted: boolean) {
  if (muted) return
  try {
    const target = audioOutput()
    if (!target) return
    const { audio, output } = target
    const now = audio.currentTime
    const notes: Note[] = cues[cue]
    for (const [hz, delay, duration, glideTo = hz, peak = .085] of notes) {
      const at = now + delay
      const tone = audio.createOscillator()
      const envelope = audio.createGain()
      tone.type = cue === 'imposters' || cue === 'vote' ? 'triangle' : 'sine'
      tone.frequency.setValueAtTime(hz, at)
      tone.frequency.exponentialRampToValueAtTime(glideTo, at + duration * .65)
      envelope.gain.setValueAtTime(0, at)
      envelope.gain.linearRampToValueAtTime(peak, at + .006)
      envelope.gain.exponentialRampToValueAtTime(.0001, at + duration)
      tone.connect(envelope).connect(output)
      tone.start(at)
      tone.stop(at + duration)
    }
  } catch { /* A device without usable audio can still play the game. */ }
}
