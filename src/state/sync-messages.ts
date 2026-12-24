import type { Fact } from './facts'
import type { SyncedName, SyncedSettings } from './synced'

/** One setting, and when the player changed it. */
export type Change = { [Name in SyncedName]: { name: Name; value: SyncedSettings[Name]; changedAt: string } }[SyncedName]

/** What a browser sends to /api/sync. */
export interface SyncRequest {
  /** Whose progress the browser thinks this is. The server refuses if somebody else is signed in. */
  player: string
  /** The number of the last fact it received. */
  after: number
  facts: Fact[]
  settings: Change[]
}

export interface SyncAnswer {
  /** Everything newer, in the order it was stored. That includes what was just sent. */
  facts: Fact[]
  /** Send this back as `after` next time. */
  last: number
  /** True when there wasn't room for everything. */
  more: boolean
  /** All synced settings, as the account has them now. */
  settings: Change[]
}
