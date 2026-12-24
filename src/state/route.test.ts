import { expect, it } from 'vitest'
import { readRoute, type Route, writeRoute } from './route'

it.each<Route>([
  { mode: 'free' },
  { mode: 'practice', activity: null },
  { mode: 'practice', activity: 'jam' },
  { mode: 'learn', lesson: null, step: 0 },
  { mode: 'learn', lesson: '1.2', step: 3 },
])('reads back what it writes: %o', (route) => {
  expect(readRoute(new URL(writeRoute(route), 'http://x').search)).toEqual(route)
})

it('opens Free mode for older links and unknown modes', () => {
  expect(readRoute('?key=A&scale=blues')).toEqual({ mode: 'free' })
  expect(readRoute('?mode=practice&do=juggle')).toEqual({ mode: 'practice', activity: null })
  expect(readRoute('?mode=review')).toEqual({ mode: 'free' })
  expect(readRoute('?mode=learn&lesson=1.1&step=-4')).toEqual({ mode: 'learn', lesson: '1.1', step: 0 })
})
