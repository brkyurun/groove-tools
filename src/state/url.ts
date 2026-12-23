import type { NoteName } from '../theory/notes'
import { pitchClassOf } from '../theory/notes'
import { findScale } from '../theory/scales'
import type { System } from '../theory/shapes'
import { findPreset, parseTuningKey, TUNING_PRESETS, type Tuning, tuningKey } from '../theory/tunings'
import { DEFAULT_SELECTION, type Explorer, type Selection } from './explorer'

/**
 * Links look like ?key=Fs&scale=major&shapes=3nps&shape=2&octave=1&tuning=drop-d.
 * People keep and share these, so existing names must keep working.
 */
const SYSTEM_NAMES: Record<System, string> = { box: 'boxes', position: 'positions', three: '3nps', full: 'full' }

const LETTERS = 'CDEFGAB'

/** F♯ is written Fs because # would cut the link short. */
const writeKey = ({ letter, accidental }: NoteName): string =>
  LETTERS[letter]! + (accidental > 0 ? 's' : accidental < 0 ? 'b' : '')

function readKey(text: string | null): Pick<Selection, 'root' | 'accidental'> | null {
  const match = /^([A-G])([sb]?)$/.exec(text ?? '')
  if (!match) return null
  const accidental = match[2] === 's' ? 1 : match[2] === 'b' ? -1 : null
  return { root: pitchClassOf({ letter: LETTERS.indexOf(match[1]!), accidental: accidental ?? 0 }), accidental }
}

const readTuning = (text: string | null): Tuning | null =>
  text ? (TUNING_PRESETS.find((t) => t.id === text)?.strings ?? parseTuningKey(text)) : null

function readWhole(text: string | null, lowest: number): number | null {
  const value = Number(text)
  return text && Number.isInteger(value) && value >= lowest ? value : null
}

/** Describes what is on screen, not what was asked for, so a link always opens the same view. */
export function writeLink(selection: Selection, view: Explorer): string {
  const params = new URLSearchParams({
    key: writeKey(view.rootName),
    scale: selection.scale.id,
    shapes: SYSTEM_NAMES[view.system],
  })
  if (view.current) {
    params.set('shape', String(view.current.number))
    if (view.current.octave > 0) params.set('octave', String(view.current.octave))
  }
  params.set('tuning', findPreset(selection.tuning)?.id ?? tuningKey(selection.tuning))
  return `?${params}`
}

/** Reads a link, using defaults for anything missing or invalid. Null if it doesn't describe a view at all. */
export function readLink(search: string): Selection | null {
  const params = new URLSearchParams(search)
  if (!['key', 'scale', 'shapes', 'shape', 'tuning'].some((name) => params.has(name))) return null
  const system = (Object.keys(SYSTEM_NAMES) as System[]).find((s) => SYSTEM_NAMES[s] === params.get('shapes'))
  return {
    ...DEFAULT_SELECTION,
    ...readKey(params.get('key')),
    scale: findScale(params.get('scale') ?? '') ?? DEFAULT_SELECTION.scale,
    system: system ?? DEFAULT_SELECTION.system,
    shape: readWhole(params.get('shape'), 1) ?? DEFAULT_SELECTION.shape,
    octave: readWhole(params.get('octave'), 0) ?? DEFAULT_SELECTION.octave,
    tuning: readTuning(params.get('tuning')) ?? DEFAULT_SELECTION.tuning,
  }
}
