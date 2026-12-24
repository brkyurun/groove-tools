import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { Picker } from './Picker'

const options = ['major', 'minor', 'Dorian', 'Lydian'].map((name) => ({ value: name, name }))

function Example() {
  const [value, setValue] = useState('minor')
  return <Picker label="Scale" options={options} value={value} onChange={setValue} />
}

const button = () => screen.getByRole('button')
const activeOption = () => {
  const id = screen.getByRole('listbox').getAttribute('aria-activedescendant')!
  return document.getElementById(id)!.textContent
}

afterEach(cleanup)

describe('Picker', () => {
  it('opens on the current choice and picks another with the mouse', async () => {
    render(<Example />)
    await userEvent.click(button())
    expect(activeOption()).toBe('minor')
    await userEvent.click(screen.getByRole('option', { name: 'Dorian' }))
    expect(button().textContent).toBe('Dorian')
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('works by keyboard and returns focus to the button', async () => {
    render(<Example />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(button().textContent).toBe('Dorian')
    expect(document.activeElement).toBe(button())
  })

  it('jumps to an option by typing, and Escape leaves the choice alone', async () => {
    render(<Example />)
    await userEvent.click(button())
    await userEvent.keyboard('ly')
    expect(activeOption()).toBe('Lydian')
    await userEvent.keyboard('{Escape}')
    expect(button().textContent).toBe('minor')
  })

  it('closes when the button is clicked again or the player clicks elsewhere', async () => {
    render(<Example />)
    await userEvent.click(button())
    await userEvent.click(button())
    expect(screen.queryByRole('listbox')).toBeNull()
    await userEvent.click(button())
    await userEvent.click(document.body)
    expect(screen.queryByRole('listbox')).toBeNull()
  })
})
