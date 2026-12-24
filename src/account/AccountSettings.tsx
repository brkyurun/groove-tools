import { useState } from 'react'
import { type Account, deleteAccount, signOut, useAccount } from './account'
import { GoogleButton } from './GoogleButton'
import './account.css'

const things = (count: number) => (count === 1 ? '1 thing' : `${count} things`)

function howItGoes({ sync, waiting }: Account): string {
  if (sync === 'expired') return 'Your sign-in has run out. Sign in again to carry on syncing. Nothing is lost.'
  if (sync === 'later') return waiting > 0 ? `${things(waiting)} waiting to be sent. That happens by itself once there is a connection.` : 'Could not check for news. Trying again later.'
  if (sync === 'done') return 'Everything is up to date.'
  return ''
}

/** The account part of Settings: signing in, how syncing goes, signing out and deleting. */
export function AccountSettings() {
  const account = useAccount()
  const { player, sync, waiting } = account
  const [asking, setAsking] = useState<'nothing' | 'losing' | 'delete' | 'again'>('nothing')
  const [isBusy, setIsBusy] = useState(false)
  const [failed, setFailed] = useState('')

  if (!player) {
    return (
      <section className="account" aria-label="Account">
        <p>Sign in to keep your progress and have it on all your devices. It's optional.</p>
        <GoogleButton />
      </section>
    )
  }

  const attempt = async (message: string, action: () => Promise<void>) => {
    setIsBusy(true)
    setFailed('')
    try {
      await action()
    } catch {
      setFailed(message)
    }
    setIsBusy(false)
  }
  const leave = (losing: boolean) =>
    attempt('Could not sign out. That needs a connection.', async () => setAsking((await signOut({ losing })) ? 'nothing' : 'losing'))
  const remove = () =>
    attempt('Could not delete the account. Nothing has changed. Try again later.', async () => setAsking((await deleteAccount()) === 'again' ? 'again' : 'nothing'))

  return (
    <section className="account" aria-label="Account">
      <p className="account-who">
        <strong>{player.name}</strong>
        <span>{player.email}</span>
      </p>
      <p className="note-line" role="status">
        {failed || howItGoes(account)}
      </p>
      {sync === 'expired' && asking === 'nothing' && <GoogleButton />}

      {asking === 'nothing' && (
        <div className="account-actions">
          <button type="button" className="quiet" disabled={isBusy} onClick={() => leave(false)}>
            Sign out
          </button>
          <button type="button" className="quiet" disabled={isBusy} onClick={() => setAsking('delete')}>
            Delete account
          </button>
        </div>
      )}
      {asking === 'losing' && (
        <Question
          text={`${things(waiting)} you did here couldn't be sent. Signing out now loses them.`}
          yes="Sign out anyway"
          no="Stay signed in"
          isBusy={isBusy}
          onYes={() => leave(true)}
          onNo={() => setAsking('nothing')}
        />
      )}
      {asking === 'delete' && (
        <Question
          text="This deletes your account and everything stored online. It can't be undone. Your progress stays in this browser."
          yes="Delete my account"
          no="Keep it"
          isBusy={isBusy}
          onYes={remove}
          onNo={() => setAsking('nothing')}
        />
      )}
      {asking === 'again' && (
        <>
          <p>To be sure it's you, sign in once more. Then you have a day to delete the account.</p>
          <GoogleButton />
        </>
      )}
    </section>
  )
}

interface QuestionProps {
  text: string
  yes: string
  no: string
  isBusy: boolean
  onYes: () => void
  onNo: () => void
}

/** Asks before something is lost. The safe answer comes first, and has the focus. */
function Question({ text, yes, no, isBusy, onYes, onNo }: QuestionProps) {
  return (
    <div role="group" aria-label="Are you sure?">
      <p>{text}</p>
      <div className="account-actions">
        <button type="button" className="option" autoFocus disabled={isBusy} onClick={onNo}>
          {no}
        </button>
        <button type="button" className="quiet" disabled={isBusy} onClick={onYes}>
          {yes}
        </button>
      </div>
    </div>
  )
}
