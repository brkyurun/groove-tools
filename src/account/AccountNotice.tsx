import { useState } from 'react'
import { type Account, handOver, sendAway, tell, useAccount } from './account'
import './account.css'

/** Says how signing in went, above the page, until it's dismissed. */
export function AccountNotice() {
  const account = useAccount()
  return (
    <div className="notice" role="status">
      {account.notice && <Message key={account.notice.kind} account={account} notice={account.notice} />}
    </div>
  )
}

const firstWord = (name: string) => name.split(' ')[0]!

function Message({ account, notice }: { account: Account; notice: NonNullable<Account['notice']> }) {
  const [problem, setProblem] = useState('')

  if (notice.kind === 'stranger') {
    const { here, now } = notice
    const [before, after] = [firstWord(here.name), firstWord(now.name)]
    const [old, next] = before === after ? [here.email, now.email] : [before, after]
    const attempt = (action: () => Promise<void>) => action().catch(() => setProblem('That needs a connection. Nothing has changed.'))
    return (
      <>
        <p>
          This browser holds {old}'s progress, and {next} has signed in.{' '}
          {account.waiting > 0
            ? `Some of what ${old} did here hasn't been sent, and would be lost by switching.`
            : `What ${old} did is safe in their own account.`}{' '}
          {problem}
        </p>
        <button type="button" className="option" onClick={() => attempt(() => handOver(now))}>
          Switch to {next}
        </button>
        <button type="button" className="option" onClick={() => attempt(sendAway)}>
          Stay with {old}
        </button>
      </>
    )
  }

  return (
    <>
      <p>
        {notice.kind === 'welcome' && `Signed in as ${notice.name}. Your progress is now kept in your account.`}
        {notice.kind === 'failed' && "Signing in didn't work. Nothing has changed, and you can try again from Settings."}
        {notice.kind === 'deleted' && 'Your account is deleted. Your progress is still in this browser.'}
      </p>
      <button type="button" className="option" onClick={() => tell(null)}>
        OK
      </button>
    </>
  )
}
