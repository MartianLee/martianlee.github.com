// What the page shows: selection, guided path, hidden lanes and point in time. Pure, so that the
// rules for actions that collide live in one place.
import { Y1 } from './layout.ts'
import type { AiMapNode, AiMapStory, LaneId } from './types.ts'

export const FIRST_MONTH = 2022 * 12 + 10 // October 2022: ChatGPT is the first dot to appear
export const LAST_MONTH = 2026 * 12 + 12

export interface MapState {
  selected: string | null
  path: { story: number; step: number } | null
  hidden: ReadonlySet<LaneId>
  month: number // year * 12 + month (1 to 12); everything up to the end of it is shown
  playing: boolean
}

export type MapAction =
  | { type: 'pick'; id: string | null }
  | { type: 'path'; story: number }
  | { type: 'step'; to: number } // past the last step ends the path
  | { type: 'lane'; id: LaneId }
  | { type: 'month'; month: number }
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'tick'; byYear?: boolean }

export const initialState: MapState = {
  selected: null,
  path: null,
  hidden: new Set(),
  month: LAST_MONTH,
  playing: false,
}

export function monthOf(date: string): number {
  const [year, month] = date.split('-').map(Number)
  return year * 12 + month
}

/** for the engine; just short of the next month, so that an entry dated on its 1st stays hidden */
export function untilOf(month: number): number {
  return month === LAST_MONTH ? Y1 : month / 12 - 1e-6
}

export function createReducer(nodes: AiMapNode[], stories: AiMapStory[]) {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const stepNodes = (story: number) => stories[story].steps.map((s) => byId.get(s.id)!)

  const clear = (s: MapState): MapState =>
    s.selected === null && s.path === null && !s.playing
      ? s
      : { ...s, selected: null, path: null, playing: false }

  /** selects an entry and makes sure that it, and everything in `needed`, can be seen */
  function show(s: MapState, node: AiMapNode, path: MapState['path'], needed = [node]): MapState {
    const hidden = needed.some((n) => s.hidden.has(n.lane))
      ? new Set([...s.hidden].filter((id) => !needed.some((n) => n.lane === id)))
      : s.hidden
    const month = needed.some((n) => monthOf(n.date) > s.month) ? LAST_MONTH : s.month
    const same =
      path?.story === s.path?.story && path?.step === s.path?.step ? s.path : (path ?? null)
    if (
      node.id === s.selected &&
      same === s.path &&
      hidden === s.hidden &&
      month === s.month &&
      !s.playing
    )
      return s
    return { selected: node.id, path: same, hidden, month, playing: false }
  }

  /** ends selection and path when the selected entry, or any step of the path, is gone */
  function drop(s: MapState, gone: (n: AiMapNode) => boolean): MapState {
    const held = [
      ...(s.selected ? [byId.get(s.selected)!] : []),
      ...(s.path ? stepNodes(s.path.story) : []),
    ]
    return held.some(gone) ? { ...s, selected: null, path: null } : s
  }

  return function reduce(s: MapState, a: MapAction): MapState {
    switch (a.type) {
      case 'pick': {
        const node = a.id ? byId.get(a.id) : undefined
        if (!node) return clear(s)
        let path = s.path
        if (path) {
          const step = stories[path.story].steps.findIndex((x) => x.id === node.id)
          if (step >= 0) path = { story: path.story, step }
        }
        return show(s, node, path)
      }
      case 'path': {
        if (!stories[a.story]) return s
        const steps = stepNodes(a.story)
        return show(s, steps[0], { story: a.story, step: 0 }, steps)
      }
      case 'step': {
        if (!s.path || a.to < 0) return s
        const { story } = s.path
        if (a.to >= stories[story].steps.length) return clear(s)
        return show(s, stepNodes(story)[a.to], { story, step: a.to })
      }
      case 'lane': {
        const hidden = new Set(s.hidden)
        if (hidden.delete(a.id)) return { ...s, hidden }
        hidden.add(a.id)
        return { ...drop(s, (n) => n.lane === a.id), hidden }
      }
      case 'month': {
        const month = Math.max(FIRST_MONTH, Math.min(LAST_MONTH, a.month))
        if (month === s.month && !s.playing) return s
        return { ...drop(s, (n) => monthOf(n.date) > month), month, playing: false }
      }
      case 'play':
        if (s.playing) return s
        return {
          ...s,
          selected: null,
          path: null,
          month: s.month >= LAST_MONTH ? FIRST_MONTH : s.month,
          playing: true,
        }
      case 'pause':
        return s.playing ? { ...s, playing: false } : s
      case 'tick': {
        if (!s.playing) return s
        if (s.month >= LAST_MONTH) return { ...s, playing: false }
        const next = a.byYear ? (Math.floor(s.month / 12) + 1) * 12 : s.month + 1
        return { ...s, month: Math.min(LAST_MONTH, next) }
      }
    }
  }
}

/** reading another entry in the middle of a path */
export function isAway(s: MapState, stories: AiMapStory[]): boolean {
  return !!s.path && stories[s.path.story].steps[s.path.step].id !== s.selected
}
