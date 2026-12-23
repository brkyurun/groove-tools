import { useEffect, useRef, useState } from 'react'
import { usePlayer } from './audio/usePlayer'
import { Picker } from './controls/Picker'
import { Settings } from './controls/Settings'
import { shapeName, ShapeStepper } from './controls/ShapeStepper'
import { Share } from './controls/Share'
import { BPM_STEP, clampBpm, Transport } from './controls/Transport'
import { TuningEditor } from './controls/TuningEditor'
import { useShortcuts } from './controls/useShortcuts'
import { Neck } from './neck/Neck'
import type { LabelMode } from './neck/NoteMarker'
import { shapesBeside } from './state/explorer'
import { useExplorer } from './state/useExplorer'
import { formatNote } from './theory/notes'
import { findScale, rootNames, SCALES, scaleTitle } from './theory/scales'
import { type Shape, systemLabel } from './theory/shapes'
import { findPreset, openStringNames, parseTuningKey, TUNING_PRESETS, type Tuning, tuningKey } from './theory/tunings'

const LABELS: { id: LabelMode; name: string }[] = [
  { id: 'names', name: 'Names' },
  { id: 'degrees', name: 'Degrees' },
  { id: 'roots', name: 'Roots' },
]

const SCALE_OPTIONS = SCALES.map((s) => ({ value: s.id as string, name: s.name }))
const ADJUST = 'adjust'

export function App() {
  const { selection, view, preferences, change, prefer } = useExplorer()
  const [editingTuning, setEditingTuning] = useState(false)
  const tuningPicker = useRef<HTMLDivElement>(null)

  const { scale, tuning } = selection
  const { labels, leftHanded, timing, volume, tunings: savedTunings } = preferences
  const player = usePlayer(view.pitches, timing, volume)
  const title = scaleTitle(view.rootName, scale)

  const goTo = (shape: Shape | null) => shape && change({ shape: shape.number, octave: shape.octave })
  const retime = (part: Partial<typeof timing>) => prefer({ timing: { ...timing, ...part } })

  const beside = shapesBeside(view, leftHanded)
  useShortcuts(preferences.shortcuts, {
    play: player.toggle,
    left: () => goTo(beside.left),
    right: () => goTo(beside.right),
    slower: () => retime({ bpm: clampBpm(timing.bpm - BPM_STEP) }),
    faster: () => retime({ bpm: clampBpm(timing.bpm + BPM_STEP) }),
    loop: () => retime({ loop: !timing.loop }),
    click: () => retime({ click: !timing.click }),
    labels: () => prefer({ labels: LABELS[(LABELS.findIndex((l) => l.id === labels) + 1) % LABELS.length]!.id }),
  })

  useEffect(() => {
    document.title = `${title} | Groove Tools`
  }, [title])

  const keyOptions = Array.from({ length: 12 }, (_, pitch) => ({
    value: pitch,
    name: formatNote(pitch === selection.root ? view.rootName : rootNames(pitch, scale)[0]!),
  }))

  const currentTuning = tuningKey(tuning)
  const saved = savedTunings.find((t) => tuningKey(t.strings) === currentTuning)
  const tuningName = findPreset(tuning)?.name ?? saved?.name ?? null
  const tuningOption = (name: string, strings: Tuning) => ({
    value: tuningKey(strings),
    name,
    detail: openStringNames(strings).join(' '),
  })
  const tuningOptions = [
    ...TUNING_PRESETS.map((t) => tuningOption(t.name, t.strings)),
    ...savedTunings.map((t) => tuningOption(t.name, t.strings)),
    ...(tuningName === null ? [tuningOption('Custom', tuning)] : []),
    { value: ADJUST, name: 'Adjust strings', separated: true },
  ]

  const caption = {
    title,
    detail: `${shapeName(view)}, ${tuningName ?? 'custom'} tuning (${openStringNames(tuning).join(' ')})`,
    notes: view.noteNames.join(' '),
  }

  return (
    <div className="app">
      <header className="bar">
        <span className="wordmark">Groove Tools</span>
        <div className="choices">
          <Share caption={caption} />
          <Settings preferences={preferences} onChange={prefer} />
        </div>
      </header>

      <main className="explorer">
        <div className="row">
          <h1 className="title">
            <Picker
              label="Key"
              options={keyOptions}
              value={selection.root}
              onChange={(root) => change({ root, accidental: null, octave: 0 })}
            />{' '}
            <Picker
              label="Scale"
              options={SCALE_OPTIONS}
              value={scale.id}
              onChange={(id) => change({ scale: findScale(id)! })}
            />
          </h1>
          <div ref={tuningPicker}>
            <Picker
              label="Tuning"
              options={tuningOptions}
              value={currentTuning}
              onChange={(key) =>
                key === ADJUST ? setEditingTuning(true) : change({ tuning: parseTuningKey(key)!, octave: 0 })
              }
              align="end"
            />
          </div>
        </div>

        {editingTuning && (
          <TuningEditor
            tuning={tuning}
            name={tuningName}
            isSaved={saved !== undefined}
            onChange={(strings) => change({ tuning: strings })}
            onSave={(name) => prefer({ tunings: [...savedTunings, { name, strings: tuning }] })}
            onDelete={() => prefer({ tunings: savedTunings.filter((t) => t !== saved) })}
            onDone={() => {
              setEditingTuning(false)
              tuningPicker.current?.querySelector('button')?.focus()
            }}
          />
        )}

        <div className="row">
          <div className="choices" role="group" aria-label="Shapes">
            {view.systems.map((s) => (
              <button
                key={s}
                type="button"
                className="quiet"
                aria-pressed={s === view.system}
                onClick={() => change({ system: s })}
              >
                {systemLabel(s, tuning)}
              </button>
            ))}
          </div>
          <div className="choices" role="group" aria-label="Note labels">
            {LABELS.map((l) => (
              <button
                key={l.id}
                type="button"
                className="quiet"
                aria-pressed={l.id === labels}
                onClick={() => prefer({ labels: l.id })}
              >
                {l.name}
              </button>
            ))}
          </div>
        </div>

        <Neck
          view={view}
          title={title}
          stringNames={openStringNames(tuning)}
          labels={labels}
          leftHanded={leftHanded}
          sounding={player.sounding}
          onPlayNote={player.pluck}
          onSelectShape={goTo}
        />

        <div className="row below">
          <ShapeStepper
            view={view}
            leftHanded={leftHanded}
            onSelect={goTo}
          />
          <Transport
            timing={timing}
            isPlaying={player.isPlaying}
            onToggle={player.toggle}
            onChange={retime}
            volume={volume}
            onVolumeChange={(part) => prefer({ volume: { ...volume, ...part } })}
          />
        </div>

        <div className="row">
          <div className="spelling">
            <p className="note-line">{view.noteNames.join(' ')}</p>
            {view.otherRootName && (
              <button
                type="button"
                className="quiet"
                onClick={() => change({ accidental: view.otherRootName!.accidental === 1 ? 1 : -1 })}
              >
                Write as {formatNote(view.otherRootName)}
              </button>
            )}
          </div>
          <p className="note-line" role="status">
            {player.failed && 'This browser did not allow sound. Check its sound settings and try again.'}
          </p>
        </div>
      </main>
    </div>
  )
}
