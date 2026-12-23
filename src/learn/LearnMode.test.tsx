import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from '../App'
import { loadProgress } from '../state/progress'

const open = (address: string) => {
  window.history.replaceState(null, '', address)
  return render(<App />)
}
const click = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }))
const chooseGuitar = async (strings: '6 strings' | '7 strings' = '6 strings') => {
  await click(strings)
  await click(/^Standard/)
}

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = () => {}
})
afterEach(cleanup)

describe('Learn', () => {
  it('asks for a guitar once, then shows the setlist', async () => {
    open('/?mode=learn')
    await chooseGuitar()
    expect(screen.getByRole('heading', { name: 'Home' })).toBeTruthy()
    expect(screen.getByText('Finish Home to open this')).toBeTruthy()
    cleanup()
    open('/?mode=learn')
    expect(screen.queryByText('What are you playing?')).toBeNull()
  })

  it('names notes for the guitar being played', async () => {
    open('/?mode=learn&lesson=1.2')
    await chooseGuitar('7 strings')
    expect(screen.getByText(/minor pentatonic scale: B, D, E, F♯ and A/)).toBeTruthy()
  })

  it('names both homes of the natural minor scale for the guitar being played', async () => {
    open('/?mode=learn&lesson=5.3')
    await chooseGuitar('7 strings')
    expect(screen.getByText(/that is B minor and D major/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Rest on ♭3' })).toBeTruthy()
  })

  it('goes through a whole lesson and remembers it', async () => {
    open('/?mode=learn&lesson=1.1')
    await chooseGuitar()
    await click('Continue')
    await click('String 6, fret 1')
    expect(screen.getByText('That note is outside the scale.')).toBeTruthy()
    await click('String 6, fret 3')
    expect(screen.getByText('That one is G, the ♭3.')).toBeTruthy()
    await click('String 6, open')
    expect(screen.getByText('4 to go')).toBeTruthy()
    for (let i = 0; i < 4; i++) await click('Show me one')
    expect(screen.getByText('All found.')).toBeTruthy()
    await click('Continue')
    await click('Getting there')
    expect(screen.getByRole('heading', { name: 'One note is enough: done' })).toBeTruthy()
    expect(loadProgress()).toMatchObject([{ type: 'lesson', id: '1.1', rating: 'close' }])
    await click('Back to the setlist')
    expect(screen.getByRole('button', { name: /One note is enough.*finished/ })).toBeTruthy()
  })

  it('keeps its place in the address, so a reload returns to the same step', async () => {
    open('/?mode=learn&lesson=1.2')
    await chooseGuitar()
    await click('Continue')
    expect(window.location.search).toBe('?mode=learn&lesson=1.2&step=1')
    cleanup()
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Why these five?' })).toBeTruthy()
  })

  it('keeps deeper theory closed until asked for', async () => {
    open('/?mode=learn&lesson=1.1')
    await chooseGuitar()
    const deeper = screen.getByText(/^Dig deeper: why an octave/)
    const details = deeper.closest('details')!
    expect(details.open).toBe(false)
    await userEvent.click(deeper)
    expect(details.open).toBe(true)
  })

  it('offers the shape to play along with, at a tempo of your own', async () => {
    open('/?mode=learn&lesson=3.1&step=3')
    await chooseGuitar()
    expect(screen.getByRole('button', { name: 'Play along' })).toBeTruthy()
    await click('Slower')
    expect(screen.getByLabelText<HTMLInputElement>('Tempo in beats per minute').value).toBe('55')
  })

  it('stays on one string, or between two, when that is the question', async () => {
    open('/?mode=learn&lesson=4.1&step=1')
    await chooseGuitar()
    expect(screen.queryByRole('button', { name: 'String 5, open' })).toBeNull()
    await click('String 6, fret 10')
    expect(screen.getByText('5 to go')).toBeTruthy()
    cleanup()
    open('/?mode=learn&lesson=4.4&step=1')
    expect(screen.queryByRole('button', { name: 'String 5, fret 2' })).toBeNull()
    await click('String 4, fret 2')
    expect(screen.getByText('3 to go')).toBeTruthy()
  })

  it('switches modes and brings Free mode back as it was', async () => {
    open('/?key=D&scale=dorian')
    await click('Learn')
    await chooseGuitar()
    await click('Free')
    expect(document.querySelector('.neck')!.getAttribute('aria-label')).toContain('D Dorian')
  })
})
