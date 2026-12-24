import { useCallback, useEffect, useRef, useState } from 'react'
import { playGroups } from './groups'
import { Metronome } from './metronome'
import { type Heard, type Output, Player, type Source, type Volume } from './player'
import { Scheduler, type Timing } from './scheduler'

const player = new Player()

const FLASH_MS = 350

/** Shared by everything that makes sound: one thing plays at a time, and leaving the page or screen stops it. */
function usePlayback(volume: Volume) {
  /** Names what is playing, so a screen with several play buttons knows which one is on. */
  const [playing, setPlaying] = useState<string | null>(null)
  const [sounding, setSounding] = useState<Heard | null>(null)
  const [failed, setFailed] = useState(false)
  const flash = useRef<ReturnType<typeof setTimeout>>(undefined)

  const stop = useCallback(() => {
    player.stop()
    clearTimeout(flash.current)
    setPlaying(null)
    setSounding(null)
  }, [])

  useEffect(() => player.setVolume(volume), [volume])
  useEffect(() => stop, [stop])
  useEffect(() => {
    const onVisibility = () => document.hidden && stop()
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [stop])

  useScreenOn(playing !== null)

  const start = (name: string, createSource: (output: Output, startTime: number) => Source) => {
    clearTimeout(flash.current)
    setPlaying(name)
    setFailed(false)
    player.start(createSource, { onHeard: setSounding, onEnd: stop }).catch(() => {
      stop()
      setFailed(true)
    })
  }

  const pluck = (midi: number, place: string) => {
    setSounding({ pitches: [midi], place })
    clearTimeout(flash.current)
    flash.current = setTimeout(() => setSounding(null), FLASH_MS)
    setFailed(false)
    player.pluck(midi).catch(() => setFailed(true))
  }

  return { playing, sounding, failed, start, stop, pluck }
}

/** Phones lock after a short while without a touch, which would stop the sound in the middle of playing along. */
function useScreenOn(isOn: boolean) {
  useEffect(() => {
    if (!isOn || !('wakeLock' in navigator)) return
    // Refused when the battery is low, for example. Playing still works, the screen just may dim.
    const lock = navigator.wakeLock.request('screen').catch(() => null)
    return () => void lock.then((l) => l?.release())
  }, [isOn])
}

/** Keeps the newest value readable from something that started earlier, such as a loop that's still playing. */
function useLatest<T>(value: T) {
  const latest = useRef(value)
  latest.current = value
  return latest
}

/** Plays `pitches` up and down, and single notes. Changing the pitches stops playback, since they no longer match the neck. */
export function usePlayer(pitches: readonly number[], timing: Timing, volume: Volume) {
  const { playing, start, stop, ...rest } = usePlayback(volume)
  const latest = useLatest(timing)

  const key = pitches.join(' ')
  useEffect(() => stop, [key, stop])

  const toggle = () => {
    if (playing) stop()
    else start('shape', (output, startTime) => new Scheduler(pitches, () => latest.current, output, startTime))
  }

  return { ...rest, isPlaying: playing !== null, toggle }
}

/** A metronome to improvise with. `bpm` can change while it's running. */
export function useMetronome(bpm: number, volume: Volume) {
  const { playing, start, ...rest } = usePlayback(volume)
  const latest = useLatest(bpm)

  const toggle = () => {
    if (playing) rest.stop()
    else start('metronome', (output, startTime) => new Metronome(() => latest.current, output, startTime))
  }

  return { ...rest, isPlaying: playing !== null, toggle }
}

/** Plays a few notes to compare by ear. Each example has a name, so a screen can offer several. */
export function useComparison(volume: Volume) {
  const { playing, start, stop, ...rest } = usePlayback(volume)

  const toggle = (name: string, groups: readonly (readonly number[])[]) => {
    if (playing === name) stop()
    else start(name, (output, startTime) => playGroups(groups, output, startTime))
  }

  return { ...rest, playing, toggle }
}

/** Single notes only, for tapping on the neck. */
export function usePlucks(volume: Volume) {
  const { pluck, sounding, failed } = usePlayback(volume)
  return { pluck, sounding, failed }
}
