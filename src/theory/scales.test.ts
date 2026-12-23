import { describe, expect, it } from 'vitest'
import { formatNote, type NoteName, pitchClassOf } from './notes'
import { degreeLabel, findScale, rootNames, SCALES, spellScale } from './scales'

const note = (text: string): NoteName => ({
  letter: 'CDEFGAB'.indexOf(text[0]!),
  accidental: text[1] === '#' ? 1 : text[1] === 'b' ? -1 : 0,
})
const spell = (root: string, id: string) =>
  spellScale(note(root), pitchClassOf(note(root)), findScale(id)!).map(formatNote).join(' ')
const bestRoot = (root: string, id: string) =>
  rootNames(pitchClassOf(note(root)), findScale(id)!).map(formatNote)

describe('spelling', () => {
  it.each([
    ['A', 'minor-pentatonic', 'A C D E G'],
    ['A', 'blues', 'A C D E♭ E G'],
    ['F#', 'major', 'F♯ G♯ A♯ B C♯ D♯ E♯'],
    ['Bb', 'minor', 'B♭ C D♭ E♭ F G♭ A♭'],
    ['A', 'harmonic-minor', 'A B C D E F G♯'],
    ['F', 'lydian', 'F G A B C D E'],
    ['B', 'locrian', 'B C D E F G A'],
  ])('%s %s', (root, id, expected) => {
    expect(spell(root, id)).toBe(expected)
  })

  it('offers the readable root name first and drops ones that need double accidentals', () => {
    expect(bestRoot('G#', 'major')).toEqual(['A♭'])
    expect(bestRoot('F#', 'major')).toEqual(['F♯', 'G♭'])
    expect(bestRoot('Eb', 'minor-pentatonic')).toEqual(['E♭', 'D♯'])
  })

  it('finds a name without double accidentals for every root and scale', () => {
    for (const scale of SCALES) {
      for (let pitch = 0; pitch < 12; pitch++) {
        const spelled = spellScale(rootNames(pitch, scale)[0]!, pitch, scale)
        expect(spelled.every((n) => Math.abs(n.accidental) <= 1), `${pitch} ${scale.id}`).toBe(true)
        expect(spelled.map(pitchClassOf)).toEqual(scale.tones.map((t) => (pitch + t.semitones) % 12))
      }
    }
  })

  it('labels degrees against the major scale', () => {
    expect(findScale('blues')!.tones.map(degreeLabel)).toEqual(['1', '♭3', '4', '♭5', '5', '♭7'])
    expect(findScale('lydian')!.tones.map(degreeLabel)).toContain('♯4')
  })
})
