import { useCallback, useEffect, useRef, useState } from 'react'
import { Player, type Volume } from './player'
import type { Timing } from './scheduler'

const player = new Player()

const FLASH_MS = 350

/** The note being heard. A tapped note names its place; a played one lights every place with that pitch. */
export interface Sounding {
  midi: number
  place?: string
}

/** Plays `pitches` and single notes. Changing the pitches stops playback, since they no longer match the neck. */
export function usePlayer(pitches: readonly number[], timing: Timing, volume: Volume) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [sounding, setSounding] = useState<Sounding | null>(null)
  const [failed, setFailed] = useState(false)
  const latestTiming = useRef(timing)
  latestTiming.current = timing

  const stop = useCallback(() => {
    player.stop()
    setIsPlaying(false)
    setSounding(null)
  }, [])

  useEffect(() => player.setVolume(volume), [volume])

  const key = pitches.join(' ')
  useEffect(() => stop, [key, stop])

  useEffect(() => {
    const onVisibility = () => document.hidden && stop()
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [stop])

  // Lets a tapped note go dark again.
  useEffect(() => {
    if (!sounding?.place) return
    const timer = setTimeout(() => setSounding((s) => (s === sounding ? null : s)), FLASH_MS)
    return () => clearTimeout(timer)
  }, [sounding])

  const toggle = () => {
    if (isPlaying) return stop()
    setIsPlaying(true)
    setFailed(false)
    player
      .start(pitches, () => latestTiming.current, { onNote: (midi) => setSounding({ midi }), onEnd: stop })
      .catch(() => {
        stop()
        setFailed(true)
      })
  }

  const pluck = (midi: number, place: string) => {
    setSounding({ midi, place })
    setFailed(false)
    player.pluck(midi).catch(() => setFailed(true))
  }

  return { isPlaying, sounding, failed, toggle, pluck }
}
