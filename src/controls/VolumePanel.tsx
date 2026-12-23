import type { Volume } from '../audio/player'
import { Popover } from './Popover'

const NAMES: Record<keyof Volume, string> = { notes: 'Guitar', click: 'Click' }

interface Props {
  volume: Volume
  /** Only the sounds this screen can make. */
  channels: (keyof Volume)[]
  onChange: (part: Partial<Volume>) => void
}

export function VolumePanel({ volume, channels, onChange }: Props) {
  return (
    <Popover label="Volume">
      {channels.map((channel) => (
        <label key={channel} className="volume">
          <span>{NAMES[channel]}</span>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={volume[channel]}
            onChange={(e) => onChange({ [channel]: Number(e.target.value) })}
          />
          <output>{volume[channel]}</output>
        </label>
      ))}
    </Popover>
  )
}
