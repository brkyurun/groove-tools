import { type Fact, isFact } from '../src/state/facts'
import type { Change, SyncAnswer, SyncRequest } from '../src/state/sync-messages'
import { isSyncedName, readSynced, SYNCED_NAMES } from '../src/state/synced'

/** Sent at most this many at a time, and returned at most this many. The browser asks again for the rest. */
export const MOST_SENT = 500
export const MOST_RETURNED = 1000
/** Decades of daily practice. It only stops somebody filling the database on purpose. */
export const MOST_KEPT = 50_000
export const MOST_BYTES = 200_000
const LONGEST_ID = 100
const LONGEST_SETTING = 10_000

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

/** The one way of writing a time that the app uses, so the same moment never looks like two. */
const isTime = (value: unknown): value is string => {
  if (typeof value !== 'string') return false
  const time = Date.parse(value)
  return !Number.isNaN(time) && new Date(time).toISOString() === value
}

/** Only the parts we know, so nothing else can be stored through this. */
function detailsOf(fact: Fact): string {
  switch (fact.type) {
    case 'lesson':
      return JSON.stringify({ rating: fact.rating })
    case 'recall':
      return JSON.stringify({ result: fact.result })
    case 'route':
      return JSON.stringify({ rating: fact.rating, bpm: fact.bpm })
    case 'jam':
      return JSON.stringify({ rating: fact.rating, seconds: fact.seconds })
  }
}

/** Null when it isn't a request the app would make. Single damaged facts and settings are skipped, so they can't block the rest. */
export function readSyncRequest(body: unknown, now: Date): SyncRequest | null {
  if (!isRecord(body)) return null
  const { player, after, facts, settings } = body
  if (typeof player !== 'string' || !Number.isInteger(after) || (after as number) < 0) return null
  if (!Array.isArray(facts) || facts.length > MOST_SENT) return null
  if (!Array.isArray(settings) || settings.length > SYNCED_NAMES.length) return null
  return {
    player,
    after: after as number,
    facts: facts.filter((f): f is Fact => isFact(f) && isTime(f.at) && f.id.length <= LONGEST_ID),
    settings: settings.flatMap((s: unknown): Change[] => {
      if (!isRecord(s) || !isSyncedName(s.name) || !isTime(s.changedAt)) return []
      const value = readSynced(s.name, s.value)
      if (value === undefined || JSON.stringify(value).length > LONGEST_SETTING) return []
      // A clock that runs ahead would otherwise win every time.
      const changedAt = s.changedAt > now.toISOString() ? now.toISOString() : s.changedAt
      return [{ name: s.name, value, changedAt } as Change]
    }),
  }
}

const ADD_FACTS = `
insert or ignore into fact (user_id, number, type, id, at, details)
select * from (
  select ?1, (select coalesce(max(number), 0) from fact where user_id = ?1) + row_number() over (order by sent.key) as number,
    sent.value ->> 'type', sent.value ->> 'id', sent.value ->> 'at', sent.value ->> 'details'
  from json_each(?2) as sent
  where not exists (
    select 1 from fact
    where user_id = ?1 and at = sent.value ->> 'at' and type = sent.value ->> 'type' and id = sent.value ->> 'id'
  )
) where number <= ?3`

const CHANGE_SETTINGS = `
insert into setting (user_id, name, value, changed_at)
select ?1, sent.value ->> 'name', sent.value ->> 'value', sent.value ->> 'changedAt' from json_each(?2) as sent where true
on conflict (user_id, name) do update set value = excluded.value, changed_at = excluded.changed_at
where excluded.changed_at > setting.changed_at`

/** Stores what a browser sent and returns what it doesn't have yet, all as one step. */
export async function sync(db: D1Database, userId: string, { after, facts, settings }: SyncRequest): Promise<SyncAnswer> {
  const sentFacts = facts.map((f) => ({ type: f.type, id: f.id, at: f.at, details: detailsOf(f) }))
  const sentSettings = settings.map((s) => ({ ...s, value: JSON.stringify(s.value) }))
  const statements = [
    db.prepare('select number, type, id, at, details from fact where user_id = ?1 and number > ?2 order by number limit ?3').bind(userId, after, MOST_RETURNED + 1),
    db.prepare('select name, value, changed_at from setting where user_id = ?1').bind(userId),
  ]
  if (sentSettings.length) statements.unshift(db.prepare(CHANGE_SETTINGS).bind(userId, JSON.stringify(sentSettings)))
  if (sentFacts.length) statements.unshift(db.prepare(ADD_FACTS).bind(userId, JSON.stringify(sentFacts), MOST_KEPT))

  const [newer, saved] = (await db.batch<Record<string, string & number>>(statements)).slice(-2).map((r) => r.results)
  const page = newer!.slice(0, MOST_RETURNED)
  return {
    facts: page.map(({ type, id, at, details }) => ({ type, id, at, ...(JSON.parse(details!) as object) }) as unknown as Fact),
    last: page.at(-1)?.number ?? after,
    more: newer!.length > MOST_RETURNED,
    settings: saved!.map(({ name, value, changed_at }) => ({ name, value: JSON.parse(value!), changedAt: changed_at }) as unknown as Change),
  }
}
