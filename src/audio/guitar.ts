import { noiseSource } from './noise'

/**
 * The app's guitar, in the spirit of early-2000s game music. Instruments then
 * were tiny recordings: one coarse wave repeated over and over, bright for a
 * moment and then dull, with a plain fade on top. This builds the same thing
 * from scratch. The coarseness is the character, so don't smooth it away.
 */

/** Seconds of sound per note. */
const LENGTH = 2.6
/** How finely one wave is drawn, as if it had been recorded at this rate. */
const RECORDED_AT = 16000
/** Steps from silence to full volume, as in an 8-bit recording. */
const LEVELS = 127
/** Where the string is plucked, as a share of its length. */
const PLUCK_POINT = 0.22

export const midiToFrequency = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)

export function renderGuitar(midi: number, sampleRate: number): Float32Array<ArrayBuffer> {
  const frequency = midiToFrequency(midi)
  const steps = Math.max(12, Math.min(200, Math.round(RECORDED_AT / frequency)))
  const bright = wave(steps, frequency, 0.45, 5000)
  const dull = wave(steps, frequency, 1, 2000)
  const ring = Math.max(0.35, 0.95 - (midi - 40) * 0.012)
  const noise = noiseSource(midi)

  const samples = new Float32Array(Math.floor(LENGTH * sampleRate))
  let phase = 0
  let smooth = 0
  let peak = 0
  for (let i = 0; i < samples.length; i++) {
    const t = i / sampleRate
    // Held notes waver a little, once the pluck has settled.
    const waver = 1 + 0.0022 * Math.min(1, Math.max(0, (t - 0.45) / 0.4)) * Math.sin(2 * Math.PI * 5.2 * t)
    phase = (phase + (frequency * waver) / sampleRate) % 1

    // No smoothing between steps of the wave: that faint grit is the sound.
    const at = Math.floor(phase * steps)
    const shine = Math.exp(-t / 0.13)
    const string = shine * bright[at]! + (1 - shine) * dull[at]!
    const fade = 0.45 * Math.exp(-t / 0.16) + 0.55 * Math.exp(-t / ring)
    const pick = 0.22 * noise() * Math.exp(-t / 0.004)

    smooth += 0.62 * (string * fade + pick - smooth)
    samples[i] = smooth
    peak = Math.max(peak, Math.abs(smooth))
  }
  const fadeIn = sampleRate * 0.0015
  const fadeOut = sampleRate * 0.3
  // Ears are more sensitive to high notes, so those are made quieter to match the low ones.
  const level = 10 ** (-Math.max(0, midi - 40) / 90)
  return samples.map((v, i) => (v / peak) * level * Math.min(1, i / fadeIn, (samples.length - i) / fadeOut))
}

/** One wave of a plucked string in `steps` coarse steps. Overtones weaken by `slope`, and more so above `cutoff`. */
function wave(steps: number, frequency: number, slope: number, cutoff: number): Float32Array {
  const shape = new Float32Array(steps)
  for (let n = 1; n < steps / 2; n++) {
    const level = Math.sin(n * Math.PI * PLUCK_POINT) / n ** slope / (1 + ((n * frequency) / cutoff) ** 2)
    for (let i = 0; i < steps; i++) shape[i]! += level * Math.sin((2 * Math.PI * n * i) / steps)
  }
  const mean = shape.reduce((a, b) => a + b, 0) / steps
  const peak = shape.reduce((max, v) => Math.max(max, Math.abs(v - mean)), 0)
  return shape.map((v) => Math.round(((v - mean) / peak) * LEVELS) / LEVELS)
}
