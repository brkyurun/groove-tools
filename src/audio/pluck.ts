/** Seconds of sound rendered per note. */
const LENGTH = 3

/** Where the string is plucked, as a share of its length from the bridge. Further along is rounder. */
const PLUCK_POINT = 0.27

export const midiToFrequency = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)

type Samples = Float32Array<ArrayBuffer>

/**
 * A plucked guitar string. What keeps it from sounding like a harpsichord is
 * that its overtones start weak and die within a fraction of a second, while
 * the fundamental rings on. Both are set here on purpose, so take care when
 * changing either.
 */
export function renderPluck(midi: number, sampleRate: number): Samples {
  const frequency = midiToFrequency(midi)
  const ring = Math.max(1.4, 4.5 - (midi - 40) * 0.06)

  // A real string swings in two directions that die at different rates and are
  // a hair apart in pitch, which gives the note a quick bloom and a long tail.
  const across = renderString(frequency, ring, sampleRate)
  const towards = renderString(frequency * 2 ** (1.2 / 1200), ring * 0.35, sampleRate)
  const out = across.map((v, i) => v + 0.6 * towards[i]!)

  addFingerNoise(out, midi, sampleRate)
  resonate(out, 105, 1.1, 2.5, sampleRate)
  resonate(out, 215, 1.3, 2.5, sampleRate)
  return shape(out, sampleRate)
}

/** Seconds for a partial at `frequency` to fall silent, when the fundamental takes `ring` seconds. */
const OVERTONE_RING = 0.8
const OVERTONE_REFERENCE = 2200

/** One vibration, circulating in a delay line one wave long and losing some of its brightness on every trip. */
function renderString(frequency: number, ring: number, sampleRate: number): Samples {
  const angle = (hz: number) => (2 * Math.PI * hz) / sampleRate
  const omega = angle(frequency)
  const lossPerTrip = (seconds: number) => 10 ** (-3 / (frequency * seconds))

  // Pick the low-pass that makes overtones fade at the chosen rate, without
  // eating so much of the fundamental that it couldn't ring for its own time.
  const response = (pole: number, w: number) => (1 - pole) / Math.sqrt(1 - 2 * pole * Math.cos(w) + pole * pole)
  const overtone = angle(Math.max(OVERTONE_REFERENCE, frequency * 3))
  const target = lossPerTrip(Math.min(OVERTONE_RING, ring)) / lossPerTrip(ring)
  let pole = 0
  for (let step = 0.5; step > 1e-5; step /= 2) {
    const tried = pole + step
    const fundamentalSurvives = lossPerTrip(ring) / response(tried, omega) < 0.9998
    if (tried < 0.98 && fundamentalSurvives && response(tried, overtone) / response(tried, omega) > target) pole = tried
  }
  const gain = lossPerTrip(ring) / response(pole, omega)

  // The low-pass delays the wave slightly, and a whole number of samples is
  // rarely one wave long. The all-pass filter makes up the exact remainder,
  // without which high frets would sound clearly out of tune.
  const filterDelay = Math.atan2(pole * Math.sin(omega), 1 - pole * Math.cos(omega)) / omega
  const wanted = sampleRate / frequency - filterDelay
  const size = Math.floor(wanted - 0.3)
  const remainder = wanted - size
  const tuning = Math.sin(((1 - remainder) * omega) / 2) / Math.sin(((1 + remainder) * omega) / 2)

  const line = pluckedShape(size, frequency)
  const out = new Float32Array(Math.floor(LENGTH * sampleRate))
  let low = 0
  let lastIn = 0
  let lastOut = 0
  for (let i = 0; i < out.length; i++) {
    const at = i % size
    out[i] = line[at]!
    low = (1 - pole) * line[at]! + pole * low
    const damped = gain * low
    lastOut = tuning * damped + lastIn - tuning * lastOut
    lastIn = damped
    line[at] = lastOut
  }
  return out
}

/** One wave of a string let go from a soft bend: each overtone weaker than the last, and few above 3 kHz. */
function pluckedShape(size: number, frequency: number): Float32Array {
  const wave = new Float32Array(size)
  for (let n = 1; n < size / 2; n++) {
    const softness = 1 / (1 + ((n * frequency) / 3200) ** 2)
    if (softness < 0.002) break
    const level = (Math.sin(n * Math.PI * PLUCK_POINT) / n ** 0.35) * softness
    for (let i = 0; i < size; i++) wave[i]! += level * Math.sin((2 * Math.PI * n * i) / size)
  }
  return wave
}

/** The short, dull thump of a fingertip leaving the string. Seeded so a note always sounds the same. */
function addFingerNoise(samples: Samples, midi: number, sampleRate: number) {
  let seed = midi * 7919 + 1
  let soft = 0
  for (let i = 0; i < sampleRate * 0.04; i++) {
    seed = (seed * 48271) % 2147483647
    soft += 0.12 * ((seed / 2147483647) * 2 - 1 - soft)
    samples[i]! += 0.35 * soft * Math.exp(-i / (sampleRate * 0.007))
  }
}

/** Lifts the sound around one pitch, as the air and wood of a guitar body do. */
function resonate(samples: Samples, hz: number, q: number, decibels: number, sampleRate: number) {
  const w = (2 * Math.PI * hz) / sampleRate
  const lift = 10 ** (decibels / 40)
  const width = Math.sin(w) / (2 * q)
  const a0 = 1 + width / lift
  const b0 = (1 + width * lift) / a0
  const b1 = (-2 * Math.cos(w)) / a0
  const b2 = (1 - width * lift) / a0
  const a2 = (1 - width / lift) / a0
  let [x1, x2, y1, y2] = [0, 0, 0, 0]
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i]!
    const y = b0 * x + b1 * x1 + b2 * x2 - b1 * y1 - a2 * y2
    ;[x2, x1, y2, y1] = [x1, x, y1, y]
    samples[i] = y
  }
}

/** Even loudness across notes, a slightly soft start, and no clicks at either end. */
function shape(samples: Samples, sampleRate: number): Samples {
  const peak = samples.reduce((max, v) => Math.max(max, Math.abs(v)), 0) || 1
  const fadeIn = sampleRate * 0.004
  const fadeOut = sampleRate * 0.5
  return samples.map((v, i) => (v / peak) * Math.min(1, i / fadeIn, (samples.length - i) / fadeOut))
}
