/**
 * A metronome click like a small wood block. It sits well above most guitar
 * notes in pitch and lasts long enough to be heard over them. An accent is
 * higher and twice as loud, so the start of a bar is easy to hear.
 */
export function renderClick(accent: boolean, sampleRate: number): Float32Array<ArrayBuffer> {
  const pitch = accent ? 2000 : 1500
  const samples = new Float32Array(Math.floor(sampleRate * 0.12))
  for (let i = 0; i < samples.length; i++) {
    const t = i / sampleRate
    const block = Math.sin(2 * Math.PI * pitch * t) + 0.45 * Math.sin(2 * Math.PI * pitch * 1.52 * t)
    samples[i] = (block / 1.45) * Math.exp(-t / 0.024) * Math.min(1, t / 0.0008)
  }
  const peak = samples.reduce((max, v) => Math.max(max, Math.abs(v)), 0)
  return samples.map((v) => (v / peak) * (accent ? 1 : 0.5))
}
