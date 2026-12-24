import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { App } from '../App'
import { composeImage, fileName } from './image'

afterEach(cleanup)

const caption = { title: 'F♯ major', detail: 'E shape, Standard tuning (E A D G B E)', notes: 'F♯ G♯ A♯ B C♯ D♯ E♯' }

it('composes a valid image that carries its own styles, font and caption', () => {
  render(<App />)
  const text = composeImage(document.querySelector('svg.neck')!, caption, 'dark', 'data:font/woff2;base64,AA')
  const image = new DOMParser().parseFromString(text, 'image/svg+xml')
  expect(image.querySelector('parsererror')).toBeNull()
  expect(image.documentElement.dataset.theme).toBe('dark')
  expect(image.querySelector('.title')!.textContent).toBe('F♯ major')
  expect(image.querySelectorAll('.note').length).toBe(12)
  expect(image.querySelectorAll('.note-target').length).toBe(0)
  const css = image.querySelector('style')!.textContent
  expect(css).toContain('base64,AA')
  expect(css).toContain('--shape:')
  expect(css).toContain('.contour-current')
})

it('can do without the font, for browsers that fail to load it', () => {
  render(<App />)
  const text = composeImage(document.querySelector('svg.neck')!, caption, 'light', null)
  expect(text).not.toContain('@font-face')
  expect(text).toContain('F♯ major')
})

it('names files so they work on any system', () => {
  expect(fileName(caption)).toBe('f-sharp-major-e-shape.png')
  expect(fileName({ ...caption, title: 'B♭ blues', detail: 'Shape 1 of 5, Drop D tuning' })).toBe('b-flat-blues-shape-1-of-5.png')
})
