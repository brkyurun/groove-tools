import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_PREFERENCES, load, save } from './storage'

beforeEach(() => localStorage.clear())

describe('storage', () => {
  it('returns what was saved', () => {
    const saved = {
      link: '?key=C',
      preferences: {
        theme: 'dark' as const,
        labels: 'degrees' as const,
        leftHanded: true,
        tunings: [{ name: 'Low C', strings: [36, 45, 50, 55, 59, 64] }],
        timing: { bpm: 132, notesPerBeat: 3, loop: true, click: true },
        volume: { notes: 40, click: 0 },
        shortcuts: false,
        hideAccountHint: true,
        lessonTuning: [35, 40, 45, 50, 55, 59, 64],
        weeklyGoal: 5,
      },
    }
    save(saved)
    expect(load()).toEqual(saved)
  })

  it.each(['not json', 'null', '[]', '{"preferences":7}', '{"preferences":{"theme":"pink","volume":{"notes":-5,"click":"loud"},"timing":{"bpm":9000,"notesPerBeat":2.5},"tunings":[{"name":"x"}]}}'])(
    'falls back to defaults for damaged data: %s',
    (text) => {
      localStorage.setItem('groove-tools', text)
      expect(load().preferences).toEqual(DEFAULT_PREFERENCES)
    },
  )

  it('saves one part without losing the other', () => {
    save({ link: '?key=C' })
    save({ preferences: { ...DEFAULT_PREFERENCES, leftHanded: true } })
    expect(load()).toMatchObject({ link: '?key=C', preferences: { leftHanded: true } })
  })

  it('drops saved tunings that are impossible, repeated or already presets', () => {
    const good = { name: 'Low C', strings: [36, 45, 50, 55, 59, 64] }
    const tunings = [good, good, { name: 'Standard', strings: [40, 45, 50, 55, 59, 64] }, { name: 'Bad', strings: [1, 2, 3, 4, 5, 6] }]
    localStorage.setItem('groove-tools', JSON.stringify({ preferences: { tunings } }))
    expect(load().preferences.tunings).toEqual([good])
  })
})
