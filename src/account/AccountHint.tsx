import type { ModeProps } from '../App'
import { useAccount } from './account'
import { GoogleButton } from './GoogleButton'

/** Tells guests once in a while where their progress is. One click, and it never comes back. */
export function AccountHint({ preferences, prefer }: ModeProps) {
  const { player } = useAccount()
  if (player || preferences.hideAccountHint) return null
  return (
    <aside className="account-hint" aria-label="Keeping your progress">
      <p>Your progress is saved only in this browser. Some browsers clear it when you stay away for a while. An account keeps it safe, and on all your devices.</p>
      <div className="account-actions">
        <GoogleButton />
        <button type="button" className="quiet" onClick={() => prefer({ hideAccountHint: true })}>
          Don't show this again
        </button>
      </div>
    </aside>
  )
}
