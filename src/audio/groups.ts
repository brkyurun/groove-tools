import type { Output, Source } from './player'

const SECONDS_EACH = 0.6

/** Plays groups of pitches one after another, each group together. The last one lasts twice as long. */
export function playGroups(groups: readonly (readonly number[])[], output: Pick<Output, 'note'>, startTime: number): Source {
  groups.forEach((pitches, i) => {
    const length = i === groups.length - 1 ? 2 * SECONDS_EACH : SECONDS_EACH
    output.note([...pitches], startTime + i * SECONDS_EACH, length)
  })
  // Short enough to queue at once, so there is nothing left to add later.
  return { advance: () => {}, endTime: startTime + (groups.length + 1) * SECONDS_EACH }
}
