import { expect, it } from 'vitest'
import { playGroups } from './groups'

it('plays groups in turn and lets the last one ring', () => {
  const played: [number[], number, number][] = []
  const source = playGroups([[40], [40, 46], [40, 47]], { note: (pitches, time, length) => played.push([pitches, time, length]) }, 1)
  expect(played.map(([pitches]) => pitches)).toEqual([[40], [40, 46], [40, 47]])
  expect(played.map(([, time]) => time)).toEqual([1, 1.6, 2.2])
  const [, lastTime, lastLength] = played.at(-1)!
  expect(lastLength).toBeCloseTo(2 * played[0]![2])
  expect(source.endTime).toBeCloseTo(lastTime + lastLength)
})
