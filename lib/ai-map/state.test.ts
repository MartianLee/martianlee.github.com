import { test } from 'node:test'
import assert from 'node:assert/strict'
import { aiMapNodes, aiMapStories } from '../../data/aiMap.ts'
import { Y1, yearOf } from './layout.ts'
import {
  FIRST_MONTH,
  LAST_MONTH,
  createReducer,
  initialState,
  isAway,
  monthOf,
  untilOf,
} from './state.ts'
import type { MapAction, MapState } from './state.ts'
import type { AiMapNode, AiMapStory, LaneId } from './types.ts'

const node = (id: string, date: string, lane: LaneId): AiMapNode => ({
  id,
  name: id,
  date,
  lane,
  by: 'x',
  weight: 1,
  what: { en: '', ko: '' },
  why: { en: '', ko: '' },
  from: [],
  sources: [],
  posts: [],
})

const nodes = [
  node('a', '2023-01-05', 'models'),
  node('b', '2024-03-01', 'agents'),
  node('c', '2025-06-10', 'protocols'),
  node('other', '2026-02-01', 'media'),
]
const text = { en: '', ko: '' }
const stories: AiMapStory[] = [
  { title: text, sub: text, steps: ['a', 'b', 'c'].map((id) => ({ id, say: text })) },
]
const reduce = createReducer(nodes, stories)
const run = (...actions: MapAction[]) => actions.reduce(reduce, initialState)
const month = (y: number, m: number) => y * 12 + m

test('the start: everything shown, nothing selected', () => {
  assert.equal(initialState.month, LAST_MONTH)
  assert.equal(initialState.selected, null)
  assert.equal(initialState.path, null)
  assert.equal(initialState.hidden.size, 0)
  assert.equal(initialState.playing, false)
  assert.equal(FIRST_MONTH, month(2022, 10))
})

test('pick unknown id or null: selection and path end, playback stops', () => {
  for (const id of [null, 'nothing', 'constructor', '']) {
    const s = reduce(run({ type: 'path', story: 0 }), { type: 'pick', id })
    assert.equal(s.selected, null)
    assert.equal(s.path, null)
    assert.equal(reduce(run({ type: 'play' }), { type: 'pick', id }).playing, false)
    assert.equal(reduce(initialState, { type: 'pick', id }), initialState)
  }
})

test('pick an entry: playback stops, its lane returns, a later entry moves the month to the end', () => {
  const s = run(
    { type: 'lane', id: 'protocols' },
    { type: 'lane', id: 'media' },
    { type: 'month', month: month(2023, 6) },
    { type: 'pick', id: 'c' }
  )
  assert.equal(s.selected, 'c')
  assert.deepEqual([...s.hidden], ['media'])
  assert.equal(s.month, LAST_MONTH)
  assert.equal(reduce(s, { type: 'pick', id: 'c' }), s)

  const early = run({ type: 'month', month: month(2023, 6) }, { type: 'pick', id: 'a' })
  assert.equal(early.month, month(2023, 6))
  assert.equal(reduce(run({ type: 'play' }), { type: 'pick', id: 'a' }).playing, false)
})

test('pick in the middle of a path: a step moves the path, any other entry makes it away', () => {
  const on = run({ type: 'path', story: 0 })
  assert.equal(isAway(on, stories), false)
  const step = reduce(on, { type: 'pick', id: 'c' })
  assert.deepEqual(step.path, { story: 0, step: 2 })
  assert.equal(isAway(step, stories), false)
  const away = reduce(step, { type: 'pick', id: 'other' })
  assert.equal(away.path, step.path)
  assert.equal(away.selected, 'other')
  assert.equal(isAway(away, stories), true)
  assert.equal(isAway(initialState, stories), false)
})

test('path: starts at the first step, shows every lane and month it needs', () => {
  const s = run(
    { type: 'lane', id: 'agents' },
    { type: 'lane', id: 'protocols' },
    { type: 'lane', id: 'media' },
    { type: 'month', month: month(2023, 6) },
    { type: 'path', story: 0 }
  )
  assert.equal(s.selected, 'a')
  assert.deepEqual(s.path, { story: 0, step: 0 })
  assert.deepEqual([...s.hidden], ['media'])
  assert.equal(s.month, LAST_MONTH)
  assert.equal(reduce(run({ type: 'play' }), { type: 'path', story: 0 }).playing, false)
  assert.equal(reduce(s, { type: 'path', story: 0 }), s)
  assert.equal(reduce(s, { type: 'path', story: 7 }), s)
})

test('step: as pick for that step, past the last one ends the path, negative is ignored', () => {
  const on = run({ type: 'path', story: 0 })
  const two = reduce(on, { type: 'step', to: 1 })
  assert.equal(two.selected, 'b')
  assert.deepEqual(two.path, { story: 0, step: 1 })

  const away = reduce(two, { type: 'pick', id: 'other' })
  const back = reduce(away, { type: 'step', to: 1 })
  assert.equal(back.selected, 'b')
  assert.equal(isAway(back, stories), false)

  const end = reduce(two, { type: 'step', to: 3 })
  assert.equal(end.selected, null)
  assert.equal(end.path, null)

  assert.equal(reduce(on, { type: 'step', to: -1 }), on)
  assert.equal(reduce(on, { type: 'step', to: 0 }), on)
  assert.equal(reduce(initialState, { type: 'step', to: 1 }), initialState)
})

test('lane: hiding ends selection and path when they are in it', () => {
  const picked = run({ type: 'pick', id: 'a' })
  assert.equal(reduce(picked, { type: 'lane', id: 'models' }).selected, null)
  assert.equal(reduce(picked, { type: 'lane', id: 'media' }).selected, 'a')

  const on = run({ type: 'path', story: 0 })
  const later = reduce(on, { type: 'lane', id: 'protocols' })
  assert.equal(later.selected, null)
  assert.equal(later.path, null)

  // showing a lane again never clears anything
  const hidden = run({ type: 'lane', id: 'media' }, { type: 'path', story: 0 })
  const shown = reduce(hidden, { type: 'lane', id: 'media' })
  assert.equal(shown.hidden.size, 0)
  assert.equal(shown.selected, 'a')
  assert.equal(shown.path, hidden.path)
})

test('month: stops playback, ends what is later, stays in range', () => {
  const picked = run({ type: 'pick', id: 'b' })
  assert.equal(reduce(picked, { type: 'month', month: month(2024, 3) }).selected, 'b')
  assert.equal(reduce(picked, { type: 'month', month: month(2024, 2) }).selected, null)

  const on = run({ type: 'path', story: 0 })
  const cut = reduce(on, { type: 'month', month: month(2024, 12) })
  assert.equal(cut.selected, null)
  assert.equal(cut.path, null)

  assert.equal(run({ type: 'play' }, { type: 'month', month: month(2024, 1) }).playing, false)
  assert.equal(run({ type: 'month', month: 0 }).month, FIRST_MONTH)
  assert.equal(reduce(initialState, { type: 'month', month: 99999 }), initialState)
})

test('play: ends selection and path, starts over from the end', () => {
  const s = reduce(run({ type: 'path', story: 0 }), { type: 'play' })
  assert.equal(s.playing, true)
  assert.equal(s.selected, null)
  assert.equal(s.path, null)
  assert.equal(s.month, FIRST_MONTH)
  assert.equal(reduce(s, { type: 'play' }), s)
  const mid = run({ type: 'month', month: month(2024, 5) }, { type: 'play' })
  assert.equal(mid.month, month(2024, 5))
  const paused = reduce(mid, { type: 'pause' })
  assert.equal(paused.playing, false)
  assert.equal(reduce(paused, { type: 'pause' }), paused)
})

test('tick: next month or next December, then stops at the last month', () => {
  const playing: MapState = run({ type: 'month', month: month(2023, 5) }, { type: 'play' })
  assert.equal(reduce(playing, { type: 'tick' }).month, month(2023, 6))
  const year = reduce(playing, { type: 'tick', byYear: true })
  assert.equal(year.month, month(2023, 12))
  assert.equal(reduce(year, { type: 'tick', byYear: true }).month, month(2024, 12))

  const last = { ...playing, month: LAST_MONTH }
  const stopped = reduce(last, { type: 'tick' })
  assert.equal(stopped.playing, false)
  assert.equal(stopped.month, LAST_MONTH)
  assert.equal(reduce(initialState, { type: 'tick' }), initialState)
})

test('the engine and the reducer agree on what a month shows', () => {
  assert.equal(untilOf(LAST_MONTH), Y1)
  const dates = [...aiMapNodes.map((n) => n.date), '2024-01-01', '2024-12-31', '2025-01-01']
  for (const date of dates)
    for (let m = FIRST_MONTH; m <= LAST_MONTH; m++)
      assert.equal(monthOf(date) <= m, yearOf(date) <= untilOf(m), `${date} in month ${m}`)
})

test('every path of the real data can be walked', () => {
  const real = createReducer(aiMapNodes, aiMapStories)
  aiMapStories.forEach((story, i) => {
    let s = real(initialState, { type: 'path', story: i })
    story.steps.forEach((step, to) => {
      s = real(s, { type: 'step', to })
      assert.equal(s.selected, step.id)
      assert.equal(isAway(s, aiMapStories), false)
    })
    assert.equal(real(s, { type: 'step', to: story.steps.length }).path, null)
  })
})
