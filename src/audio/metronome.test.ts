import { expect, it } from 'vitest'
import { renderClick } from './click'
import { Metronome } from './metronome'

function run(bpm: (time: number) => number, seconds: number) {
  const clicks: [number, boolean][] = []
  let now = 0
  const metronome = new Metronome(() => bpm(now), { click: (time, accent) => clicks.push([Math.round(time * 1000) / 1000, accent]) }, 0)
  for (; now < seconds; now += 0.1) metronome.advance(now)
  return clicks
}

it('clicks on every beat and accents the first of every four', () => {
  const clicks = run(() => 120, 4.2)
  expect(clicks.map(([time]) => time)).toEqual([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4])
  expect(clicks.filter(([, accent]) => accent).map(([time]) => time)).toEqual([0, 2, 4])
})

it('follows a new tempo without losing its place in the bar', () => {
  const clicks = run((time) => (time < 0.9 ? 120 : 60), 5)
  expect(clicks).toEqual([[0, true], [0.5, false], [1, false], [2, false], [3, true], [4, false]])
})

it('makes the accent twice as loud as the other clicks, without clipping', () => {
  const [accent, plain] = [true, false].map((a) => renderClick(a, 44100).reduce((max, v) => Math.max(max, Math.abs(v)), 0))
  expect(accent).toBeCloseTo(1)
  expect(accent! / plain!).toBeCloseTo(2)
})
