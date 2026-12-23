import { beforeEach, expect, it } from 'vitest'
import { loadProgress } from './progress'

beforeEach(() => localStorage.clear())

it('keeps good facts and drops damaged ones', () => {
  const good = { type: 'lesson', id: '1.1', at: '2026-12-23T10:00:00.000Z', rating: 'ideas' }
  localStorage.setItem('groove-tools-progress', JSON.stringify([good, null, { ...good, at: 'soon' }, { ...good, rating: 11 }, 'x']))
  expect(loadProgress()).toEqual([good])

  const others = [
    { type: 'recall', id: 'a', at: good.at, result: 'close' },
    { type: 'route', id: 'b', at: good.at, rating: 'lost', bpm: 80 },
    { type: 'jam', id: 'c', at: good.at, rating: 'ideas', seconds: 120 },
  ]
  localStorage.setItem('groove-tools-progress', JSON.stringify([...others, { ...others[0], result: 'great' }, { ...others[1], bpm: 'fast' }]))
  expect(loadProgress()).toEqual(others)
})

it.each(['{', '{"a":1}', 'null'])('starts empty when the whole thing is damaged: %s', (text) => {
  localStorage.setItem('groove-tools-progress', text)
  expect(loadProgress()).toEqual([])
})
