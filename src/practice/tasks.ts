import { DEFAULT_SELECTION, explore, type Explorer, isInShape, type NeckNote } from '../state/explorer'
import { type Fact, finishedLessons } from '../state/progress'
import { findScale, type Scale } from '../theory/scales'
import { type Shape, shapesOnNeck, systemsFor } from '../theory/shapes'
import type { Tuning } from '../theory/tunings'
import { dayOf } from './days'
import { PROMPTS, type Prompt } from './prompts'
import { standing } from './schedule'

/** A number from 0 up to 1, like Math.random. Passed in so tests can repeat themselves. */
export type Random = () => number

const pick = <T>(items: readonly T[], random: Random): T => items[Math.floor(random() * items.length)]!

/** Easiest first: spot the roots, then another note, then rebuild the shape from its roots. */
export const RECALL_KINDS = ['roots', 'degree', 'shape'] as const
export type RecallKind = (typeof RECALL_KINDS)[number]

/** The order shapes are met in. Each new one touches a shape already known. */
const SHAPE_ORDER = [1, 2, 5, 3, 4]
/** Past this, frets are cramped and rarely where anyone learns. */
const HIGHEST_FRET = 16

export interface RecallItem {
  id: string
  scale: string
  shape: number
  kind: RecallKind
}

const itemsFor = (scale: string, shape: number): RecallItem[] =>
  RECALL_KINDS.map((kind) => ({ id: `${scale}/${shape}/${kind}`, scale, shape, kind }))

/** Scales from finished lessons. Minor pentatonic is always there, so practice works before the first lesson. */
export const knownScales = (facts: readonly Fact[], scaleOfLesson: (id: string) => string | undefined): string[] => [
  ...new Set(['minor-pentatonic', ...[...finishedLessons(facts)].map(scaleOfLesson).filter((s) => s !== undefined)]),
]

/** Shapes met so far, plus the next one once everything about those has been got at least roughly right. */
export function knownShapes(facts: readonly Fact[], scale: string): number[] {
  const managed = new Set(facts.filter((f) => f.type === 'recall' && f.result !== 'missed').map((f) => f.id))
  const settled = SHAPE_ORDER.findIndex((shape) => itemsFor(scale, shape).some((item) => !managed.has(item.id)))
  return SHAPE_ORDER.slice(0, settled < 0 ? SHAPE_ORDER.length : settled + 1)
}

/** What to recall today: whatever is most overdue, then new things, then whatever was longest ago. */
export function chooseRecalls(facts: readonly Fact[], scales: readonly string[], now: Date, count: number): RecallItem[] {
  const today = dayOf(now)
  return scales
    .flatMap((scale) => knownShapes(facts, scale).flatMap((shape) => itemsFor(scale, shape)))
    .map((item, order) => {
      const { due, lastDay } = standing(facts, item.id)
      const group = due === null ? 1 : due <= today ? 0 : 2
      return { item, order, group, rank: group === 0 ? due! : group === 2 ? lastDay! : 0 }
    })
    .sort((a, b) => a.group - b.group || a.rank - b.rank || a.order - b.order)
    .slice(0, count)
    .map(({ item }) => item)
}

export interface RecallTask {
  item: RecallItem
  view: Explorer
  /** For the 'degree' kind: which one, as shown on the neck. */
  degree: string | null
  targets: NeckNote[]
  /** Shown from the start. */
  given: NeckNote[]
  /** True the first time a shape comes up, so it can be looked at before it's hidden. */
  isNewShape: boolean
}

const systemFor = (scale: Scale, tuning: Tuning) => systemsFor(scale, tuning)[0]!

/** The scale in one key, looking at one copy of a shape. */
const viewOf = (scale: Scale, tuning: Tuning, root: number, shape: Shape): Explorer =>
  explore({ ...DEFAULT_SELECTION, scale, tuning, root, system: systemFor(scale, tuning), shape: shape.number, octave: shape.octave })

/** Puts an item in a random key, since a shape is only known once it can be found anywhere. */
export function recallTask(item: RecallItem, facts: readonly Fact[], tuning: Tuning, random: Random): RecallTask {
  const scale = findScale(item.scale)!
  const places = Array.from({ length: 12 }, (_, root) =>
    shapesOnNeck(tuning, scale, root, systemFor(scale, tuning))
      .filter((s) => s.number === item.shape && s.high <= HIGHEST_FRET)
      .map((shape) => ({ root, shape })),
  ).flat()
  const { root, shape } = pick(places, random)
  const view = viewOf(scale, tuning, root, shape)

  const inShape = view.notes.filter((n) => isInShape(view.current, n))
  const roots = inShape.filter((n) => n.isRoot)
  const others = inShape.filter((n) => !n.isRoot)
  const degree = item.kind === 'degree' ? pick([...new Set(others.map((n) => n.degree))], random) : null
  const targets = item.kind === 'roots' ? roots : item.kind === 'degree' ? others.filter((n) => n.degree === degree) : others

  return {
    item,
    view,
    degree,
    targets,
    given: item.kind === 'roots' ? [] : roots,
    isNewShape: !facts.some((f) => f.type === 'recall' && f.id.startsWith(`${item.scale}/${item.shape}/`)),
  }
}

export interface RouteTask {
  /** Such as minor-pentatonic/1-2. */
  id: string
  view: Explorer
  from: Shape
  to: Shape
  /** Lowest first, one note per pitch, crossing from one shape to the other on a single string. */
  notes: NeckNote[]
  bpm: number
}

/**
 * Climbs one shape and slides into the next on `crossing`, where both shapes
 * share a note. Null if that would skip or repeat a note of the scale.
 */
export function routeBetween(neck: readonly NeckNote[], from: Shape, to: Shape, crossing: number): NeckNote[] | null {
  const uses = (note: NeckNote) => {
    const inFrom = from.strings[note.string]!.includes(note.fret)
    const inTo = to.strings[note.string]!.includes(note.fret)
    return note.string < crossing ? inFrom : note.string > crossing ? inTo : inFrom || inTo
  }
  const route = neck.filter(uses).sort((a, b) => a.midi - b.midi)
  const scale = [...new Set(neck.map((n) => n.midi))].sort((a, b) => a - b)
  const start = scale.indexOf(route[0]!.midi)
  return route.every((n, i) => n.midi === scale[start + i]) ? route : null
}

const ROUTE_BPM = 70
const FASTEST_ROUTE = 180

/** Starts where the player left off: a little faster if it went well, slower if it didn't. */
export function routeBpm(facts: readonly Fact[], id: string): number {
  const last = facts.filter((f) => f.type === 'route' && f.id === id).at(-1)
  if (last?.type !== 'route') return ROUTE_BPM
  const change = last.rating === 'ideas' ? 5 : last.rating === 'lost' ? -10 : 0
  return Math.min(FASTEST_ROUTE, Math.max(40, last.bpm + change))
}

/** Joins two neighbouring shapes, choosing the pair that was practised longest ago. */
export function routeTask(facts: readonly Fact[], scaleId: string, tuning: Tuning, random: Random): RouteTask {
  const scale = findScale(scaleId)!
  const known = knownShapes(facts, scaleId)
  const lastTried = (id: string) => facts.filter((f) => f.type === 'route' && f.id === id).at(-1)?.at ?? ''

  const options = Array.from({ length: 12 }, (_, root) => {
    const shapes = shapesOnNeck(tuning, scale, root, systemFor(scale, tuning)).filter((s) => s.high <= HIGHEST_FRET)
    const neck = shapes[0] ? viewOf(scale, tuning, root, shapes[0]).notes : []
    return shapes.slice(1).flatMap((to, i) => {
      const from = shapes[i]!
      // With a single shape known, its neighbour is a first look at what comes next.
      const isReady = known.length === 1 ? known.includes(from.number) : known.includes(from.number) && known.includes(to.number)
      if (!isReady) return []
      return tuning.flatMap((_, crossing) => {
        // Crossing on an outer string would hardly use one of the shapes.
        if (crossing === 0 || crossing === tuning.length - 1) return []
        const notes = routeBetween(neck, from, to, crossing)
        return notes ? [{ id: `${scaleId}/${from.number}-${to.number}`, root, from, to, notes }] : []
      })
    })
  }).flat()

  const longestAgo = [...new Set(options.map((o) => o.id))].sort((a, b) => lastTried(a).localeCompare(lastTried(b)))[0]!
  const { root, ...route } = pick(options.filter((o) => o.id === longestAgo), random)
  return { ...route, view: viewOf(scale, tuning, root, route.from), bpm: routeBpm(facts, longestAgo) }
}

/** Any prompt but the last one. */
export function choosePrompt(facts: readonly Fact[], random: Random, except?: string): Prompt {
  const last = except ?? facts.filter((f) => f.type === 'jam').at(-1)?.id
  return pick(PROMPTS.filter((p) => p.id !== last), random)
}

export type SessionStep =
  | { kind: 'recall'; task: RecallTask }
  | { kind: 'route'; task: RouteTask }
  | { kind: 'jam'; prompt: Prompt; scale: string; view: Explorer; alongside: Shape }

const RECALLS_PER_SESSION = 3

/** Turns chosen items into tasks. A shape is introduced only the first time it comes up. */
export function recallSteps(items: readonly RecallItem[], facts: readonly Fact[], tuning: Tuning, random: Random): SessionStep[] {
  const met = new Set<string>()
  return items.map((item) => {
    const task = recallTask(item, facts, tuning, random)
    const shape = `${item.scale}/${item.shape}`
    const isNewShape = task.isNewShape && !met.has(shape)
    met.add(shape)
    return { kind: 'recall', task: { ...task, isNewShape } }
  })
}

/** About ten minutes: remember, connect, then use it. */
export function buildSession(
  facts: readonly Fact[],
  scales: readonly string[],
  tuning: Tuning,
  now: Date,
  random: Random,
): SessionStep[] {
  const recalls = chooseRecalls(facts, scales, now, RECALLS_PER_SESSION)
  const scale = pick(scales, random)
  const route = routeTask(facts, scale, tuning, random)
  return [
    ...recallSteps(recalls, facts, tuning, random),
    { kind: 'route', task: route },
    // Jamming where the route was means using what was just connected.
    { kind: 'jam', prompt: choosePrompt(facts, random), scale, view: route.view, alongside: route.to },
  ]
}
