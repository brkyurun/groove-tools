import { describe, expect, it } from 'vitest'
import { midiToFrequency, renderPluck } from './pluck'

/** Measures pitch by finding how far the wave must slide to match itself again, over many cycles for precision. */
function measure(samples: Float32Array, sampleRate: number, expected: number): number {
  const period = sampleRate / expected
  const cycles = Math.max(4, Math.floor(1600 / period))
  const from = Math.floor(sampleRate * 0.15)
  const match = (lag: number) => {
    let sum = 0
    for (let i = from; i < from + 6000; i++) sum += samples[i]! * samples[i + lag]!
    return sum
  }
  const guess = Math.round(period * cycles)
  const reach = Math.max(2, Math.floor(period / 3))
  let best = guess
  for (let lag = guess - reach; lag <= guess + reach; lag++) if (match(lag) > match(best)) best = lag
  const [a, b, c] = [match(best - 1), match(best), match(best + 1)]
  return (sampleRate * cycles) / (best + (a - c) / (2 * (a - 2 * b + c)))
}

/** Share of a note's energy above 1.5 kHz, `at` seconds in. */
function brightness(samples: Float32Array, sampleRate: number, frequency: number, at: number): number {
  const window = Math.round((Math.round(0.08 * frequency) / frequency) * sampleRate)
  let total = 0
  let high = 0
  for (let n = 1; n * frequency < 10000; n++) {
    let [re, im] = [0, 0]
    for (let i = 0; i < window; i++) {
      const phase = (2 * Math.PI * n * frequency * i) / sampleRate
      const sample = samples[Math.floor(at * sampleRate) + i]! * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / window))
      re += sample * Math.cos(phase)
      im += sample * Math.sin(phase)
    }
    const energy = re * re + im * im
    total += energy
    if (n * frequency > 1500) high += energy
  }
  return high / total
}

describe('renderPluck', () => {
  it.each([44100, 48000])('is in tune across the whole neck at %i Hz', (sampleRate) => {
    // From an octave below low E to fret 24 on a high string tuned up a fifth.
    for (let midi = 28; midi <= 95; midi++) {
      const expected = midiToFrequency(midi)
      const cents = 1200 * Math.log2(measure(renderPluck(midi, sampleRate), sampleRate, expected) / expected)
      expect(Math.abs(cents), `midi ${midi} is ${cents.toFixed(1)} cents off`).toBeLessThan(4)
    }
  })

  it('starts and ends in silence, never clips, and dies away', () => {
    const samples = renderPluck(57, 44100)
    const loudest = (from: number, to: number) => samples.slice(from, to).reduce((m, v) => Math.max(m, Math.abs(v)), 0)
    expect(Math.abs(samples[0]!)).toBe(0)
    expect(Math.abs(samples.at(-1)!)).toBeLessThan(0.001)
    expect(loudest(0, samples.length)).toBeLessThanOrEqual(1)
    expect(loudest(66150, 88200)).toBeLessThan(loudest(0, 22050) / 2)
  })

  it('has a clear pluck that mellows quickly, unlike a harpsichord', () => {
    for (const midi of [45, 57, 69]) {
      const samples = renderPluck(midi, 44100)
      const start = brightness(samples, 44100, midiToFrequency(midi), 0.02)
      expect(start).toBeGreaterThan(0.02)
      expect(start).toBeLessThan(0.2)
      expect(brightness(samples, 44100, midiToFrequency(midi), 0.3)).toBeLessThan(0.01)
    }
  })
})
