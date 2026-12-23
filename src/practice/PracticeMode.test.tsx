import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from '../App'
import { loadProgress } from '../state/progress'
import { load, save } from '../state/storage'

const open = (address: string) => {
  window.history.replaceState(null, '', address)
  return render(<App />)
}
const click = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }))
const heading = () => screen.getByRole('heading', { level: 1 }).textContent
const findAll = async () => {
  while (screen.queryByRole('button', { name: 'Show me one' })) await click('Show me one')
}

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem('groove-tools', JSON.stringify({ preferences: { lessonTuning: [40, 45, 50, 55, 59, 64] } }))
  window.scrollTo = () => {}
})
afterEach(cleanup)

describe('Practice', () => {
  it('starts at level 1 with nothing done, and remembers the weekly goal', async () => {
    open('/?mode=practice')
    expect(screen.getByRole('heading', { name: 'Level 1' })).toBeTruthy()
    expect(screen.getByText('0 of 3 days this week')).toBeTruthy()
    await click(/^Weekly goal/)
    await userEvent.click(screen.getByRole('option', { name: '5 days a week' }))
    cleanup()
    open('/?mode=practice')
    expect(screen.getByText('0 of 5 days this week')).toBeTruthy()
  })

  it('leads through a whole session and adds it up', async () => {
    open('/?mode=practice')
    await click('Start')
    expect(heading()).toMatch(/^New: /)
    await click('Hide the notes')
    expect(heading()).toBe('Find the roots')
    await findAll()
    expect(screen.getByText('All found, with some help. This comes back tomorrow.')).toBeTruthy()
    await click('Continue')
    // The same shape again, so it isn't introduced twice.
    expect(heading()).toMatch(/^Find every /)
    await click('Skip')
    expect(heading()).toBe('Rebuild the shape')
    await findAll()
    await click('Continue')
    expect(heading()).toBe('Cross over')
    await click('Felt smooth')
    await click('Getting there')
    expect(heading()).toBe("Today's session: done")
    expect(screen.getByText(/You earned 26 EXP/)).toBeTruthy()
    expect(loadProgress().map((f) => f.type)).toEqual(['recall', 'recall', 'route', 'jam'])

    await click('Back to Practice')
    expect(screen.getByText('1 of 3 days this week')).toBeTruthy()
    expect(heading()).toBe('Another round?')
  })

  it('grades wild tapping as missed', async () => {
    open('/?mode=practice&do=recall')
    await click('Hide the notes')
    // Tapping everything finds the roots eventually, with plenty of wrong taps on the way.
    for (const spot of screen.getAllByRole('button', { name: /^String \d, / })) {
      if (!screen.queryByRole('button', { name: 'Show me one' })) break
      await userEvent.click(spot)
    }
    expect(loadProgress()).toMatchObject([{ type: 'recall', result: 'missed' }])
  })

  it('gives ideas in the jam room, never the same one twice in a row', async () => {
    open('/?mode=practice&do=jam')
    await click('Give me an idea')
    let last = document.querySelector('.prompt strong')!.textContent
    for (let i = 0; i < 6; i++) {
      await click('Another idea')
      const now = document.querySelector('.prompt strong')!.textContent
      expect(now).not.toBe(last)
      last = now
    }
    await click(/^Key/)
    await userEvent.click(screen.getByRole('option', { name: 'A' }))
    expect(document.querySelector('.neck')!.getAttribute('aria-label')).toContain('A minor pentatonic')
  })

  it("keeps another tab's choices when changing something else", async () => {
    open('/?mode=practice')
    save({ preferences: { ...load().preferences, lessonTuning: [35, 40, 45, 50, 55, 59, 64] } })
    await click(/^Weekly goal/)
    await userEvent.click(screen.getByRole('option', { name: '2 days a week' }))
    expect(load().preferences).toMatchObject({ weeklyGoal: 2, lessonTuning: [35, 40, 45, 50, 55, 59, 64] })
  })

  it('asks for a guitar when it does not know one', () => {
    localStorage.clear()
    open('/?mode=practice')
    expect(heading()).toBe('What are you playing?')
  })
})
