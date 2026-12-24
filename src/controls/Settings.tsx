import { AccountSettings } from '../account/AccountSettings'
import type { Preferences, Theme } from '../state/storage'
import { Popover } from './Popover'
import { SHORTCUTS } from './useShortcuts'
import './settings.css'

const THEMES: { id: Theme; name: string }[] = [
  { id: 'system', name: 'System' },
  { id: 'light', name: 'Light' },
  { id: 'dark', name: 'Dark' },
]

interface Props {
  preferences: Preferences
  onChange: (part: Partial<Preferences>) => void
}

export function Settings({ preferences, onChange }: Props) {
  return (
    <Popover label="Settings">
      <AccountSettings />
      <fieldset>
        <legend>Theme</legend>
        <div className="settings-choices">
          {THEMES.map((theme) => (
            <label key={theme.id}>
              <input
                type="radio"
                name="theme"
                checked={preferences.theme === theme.id}
                onChange={() => onChange({ theme: theme.id })}
              />
              <span>{theme.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="settings-check">
        <span>Left-handed neck</span>
        <input
          type="checkbox"
          checked={preferences.leftHanded}
          onChange={(e) => onChange({ leftHanded: e.target.checked })}
        />
      </label>
      <div className="settings-keys">
        <label className="settings-check">
          <span>Keyboard shortcuts</span>
          <input
            type="checkbox"
            checked={preferences.shortcuts}
            onChange={(e) => onChange({ shortcuts: e.target.checked })}
          />
        </label>
        {preferences.shortcuts && (
          <dl>
            {SHORTCUTS.map((s) => (
              <div key={s.id}>
                <dt>{s.does}</dt>
                <dd>
                  <kbd>{s.shown}</kbd>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <a href="https://github.com/brkyurun/groove-tools" target="_blank" rel="noreferrer">
        Source code
      </a>
      <a href="/about.html">About</a>
      <a href="/privacy.html">Privacy</a>
    </Popover>
  )
}
