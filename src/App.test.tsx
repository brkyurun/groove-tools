import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from './App'

const open = (address = '/') => {
  window.history.replaceState(null, '', address)
  return render(<App />)
}
const neck = () => document.querySelector('.neck')!.getAttribute('aria-label')
const pick = async (list: string, option: string | RegExp) => {
  await userEvent.click(screen.getByRole('button', { name: new RegExp(`^${list}:`) }))
  await userEvent.click(screen.getByRole('option', { name: option }))
}

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('App', () => {
  it('opens a shared link and keeps the address in step', async () => {
    open('/?key=G&scale=major&shapes=3nps&shape=2&tuning=standard')
    expect(neck()).toBe('G major, shape 2, frets 5 to 10')
    await userEvent.click(screen.getByRole('button', { name: 'Next shape' }))
    expect(window.location.search).toContain('shape=3')
  })

  it('remembers the view and settings after closing', async () => {
    open()
    await pick('Key', 'D')
    await userEvent.click(screen.getByRole('button', { name: 'Degrees' }))
    cleanup()
    open()
    expect(neck()).toContain('D minor pentatonic')
    expect(screen.getByRole('button', { name: 'Degrees' }).getAttribute('aria-pressed')).toBe('true')
  })

  it('swaps between two spellings of the root', async () => {
    open('/?key=Fs&scale=major')
    await userEvent.click(screen.getByRole('button', { name: 'Write as G♭' }))
    expect(neck()).toContain('G♭ major')
    expect(window.location.search).toContain('key=Gb')
  })

  it('makes, saves, reopens and deletes a custom tuning', async () => {
    open()
    await pick('Tuning', 'Adjust strings')
    const lower = screen.getByRole('button', { name: 'Lower string 6' })
    for (let i = 0; i < 4; i++) await userEvent.click(lower)
    await userEvent.type(screen.getByLabelText('Tuning name'), 'Low C')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Tuning: Low C' }))
    expect(window.location.search).toContain('tuning=36-45-50-55-59-64')

    await pick('Tuning', /^Standard/)
    await pick('Tuning', /^Low C/)
    await pick('Tuning', 'Adjust strings')
    await userEvent.click(within(screen.getByRole('region')).getByRole('button', { name: 'Delete' }))
    expect(screen.getByRole('button', { name: 'Tuning: Custom' })).toBeTruthy()
  })

  it('copies a link to the current view', async () => {
    const user = userEvent.setup()
    open('/?key=E&scale=dorian')
    await user.click(screen.getByRole('button', { name: 'Share' }))
    await user.click(screen.getByRole('button', { name: 'Copy link' }))
    expect(await screen.findByText('Link copied')).toBeTruthy()
    expect(await navigator.clipboard.readText()).toBe(window.location.href)
  })

  it('changes and remembers the tempo, keeping it in range', async () => {
    open()
    const tempo = () => screen.getByLabelText<HTMLInputElement>('Tempo in beats per minute')
    await userEvent.click(screen.getByRole('button', { name: 'Faster' }))
    expect(tempo().value).toBe('95')
    // Clicking selects what's there, so typing replaces it. That has to work a second time too.
    await userEvent.click(tempo())
    await userEvent.keyboard('133')
    expect(tempo().value).toBe('133')
    await userEvent.click(tempo())
    await userEvent.keyboard('999{Enter}')
    expect(tempo().value).toBe('240')
    cleanup()
    open()
    expect(tempo().value).toBe('240')
  })

  it('sets and remembers separate volumes', () => {
    open()
    const slider = (name: string) => screen.getByRole<HTMLInputElement>('slider', { name: new RegExp(`^${name}`) })
    fireEvent.click(screen.getByRole('button', { name: 'Volume' }))
    fireEvent.change(slider('Click'), { target: { value: '100' } })
    expect(slider('Guitar').value).toBe('70')
    cleanup()
    open()
    fireEvent.click(screen.getByRole('button', { name: 'Volume' }))
    expect(slider('Click').value).toBe('100')
  })

  it('says so when the browser has no sound, and stays usable', async () => {
    open()
    await userEvent.click(screen.getByRole('button', { name: 'Play' }))
    expect(await screen.findByText(/did not allow sound/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy()
  })

  it('steps through shapes and changes settings from the keyboard', async () => {
    open('/?key=A&scale=minor-pentatonic')
    await userEvent.keyboard('{ArrowRight}')
    expect(neck()).toContain('shape 2')
    await userEvent.keyboard('{ArrowLeft}n+')
    expect(neck()).toContain('shape 1')
    expect(screen.getByRole('button', { name: 'Degrees' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByLabelText<HTMLInputElement>('Tempo in beats per minute').value).toBe('95')
  })

  it('leaves keys alone while typing, in lists, and on tabbed-to buttons', async () => {
    open('/?tuning=36-45-50-55-59-64')
    await pick('Tuning', 'Adjust strings')
    await userEvent.type(screen.getByLabelText('Tuning name'), 'low c')
    expect(screen.getByLabelText<HTMLInputElement>('Tuning name').value).toBe('low c')
    expect(screen.getByRole('button', { name: 'Click' }).getAttribute('aria-pressed')).toBe('false')

    await userEvent.click(screen.getByRole('button', { name: /^Scale:/ }))
    await userEvent.keyboard('l')
    expect(screen.getByRole('button', { name: 'Loop' }).getAttribute('aria-pressed')).toBe('false')
    await userEvent.keyboard('{Escape}')

    await userEvent.tab()
    screen.getByRole('button', { name: 'Loop' }).focus()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('button', { name: 'Loop' }).getAttribute('aria-pressed')).toBe('true')
  })

  it('can turn shortcuts off', async () => {
    open()
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }))
    await userEvent.click(screen.getByLabelText('Keyboard shortcuts'))
    await userEvent.click(document.body)
    await userEvent.keyboard('l')
    expect(screen.getByRole('button', { name: 'Loop' }).getAttribute('aria-pressed')).toBe('false')
  })

  it('describes the shape in words', () => {
    open()
    expect(document.getElementById('neck-description')!.textContent).toContain('String 6: A fret 5, C fret 8.')
  })

  it('keeps a named tuning when Done is pressed instead of Save', async () => {
    open('/?tuning=36-45-50-55-59-64')
    await pick('Tuning', 'Adjust strings')
    await userEvent.type(screen.getByLabelText('Tuning name'), 'Low C ')
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.getByRole('button', { name: 'Tuning: Low C' })).toBeTruthy()
  })

  it('explains when a tuning has no playable shapes', () => {
    open('/?tuning=40-45-50-50-59-64')
    expect(neck()).toContain('every note on the neck')
    expect(screen.getByText(/^No shapes:/)).toBeTruthy()
  })
})
