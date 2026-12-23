import { describe, expect, it } from 'vitest'
import { findScale } from '../theory/scales'
import { DEFAULT_SELECTION, explore, type Selection } from './explorer'
import { readLink, writeLink } from './url'

const link = (part: Partial<Selection>) => {
  const selection = { ...DEFAULT_SELECTION, ...part }
  return writeLink(selection, explore(selection))
}

describe('links', () => {
  it.each<Partial<Selection>>([
    {},
    { root: 6, accidental: -1, scale: findScale('major')!, system: 'three', shape: 4 },
    { root: 6, accidental: 1, scale: findScale('major')!, system: 'position', shape: 2, octave: 1 },
    { scale: findScale('locrian')!, system: 'full' },
    { tuning: [38, 45, 50, 55, 59, 64] },
    { tuning: [36, 45, 50, 55, 59, 64] },
  ])('opens the same view it was made from: %o', (part) => {
    const text = link(part)
    const reopened = readLink(text)!
    expect(explore(reopened)).toEqual(explore({ ...DEFAULT_SELECTION, ...part }))
    expect(writeLink(reopened, explore(reopened))).toBe(text)
  })

  it('has a readable, stable format', () => {
    expect(link({ root: 6, accidental: 1, scale: findScale('major')!, system: 'three' })).toBe(
      '?key=Fs&scale=major&shapes=3nps&shape=1&tuning=standard',
    )
  })

  it('replaces invalid values with defaults', () => {
    expect(readLink('?key=H&scale=nope&shapes=x&shape=-2&octave=1.5&tuning=1-2-3')).toEqual(DEFAULT_SELECTION)
    expect(readLink('?tuning=999-45-50-55-59-64')?.tuning).toEqual(DEFAULT_SELECTION.tuning)
    expect(explore(readLink('?key=A&shape=99&octave=9')!).current).not.toBeNull()
  })

  it('ignores addresses that do not describe a view', () => {
    expect(readLink('')).toBeNull()
    expect(readLink('?utm_source=forum')).toBeNull()
  })
})
