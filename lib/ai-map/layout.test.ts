import { test } from 'node:test'
import assert from 'node:assert/strict'
import { aiMapLanes, aiMapNodes } from '../../data/aiMap.ts'
import { layoutMap, lineX, radius, yearOf } from './layout.ts'

const layout = layoutMap(aiMapLanes, aiMapNodes)
const TAU = Math.PI * 2

test('two runs give equal layouts and leave the data alone', () => {
  const before = JSON.stringify([aiMapLanes, aiMapNodes])
  assert.deepEqual(layoutMap(aiMapLanes, aiMapNodes), layout)
  assert.equal(JSON.stringify([aiMapLanes, aiMapNodes]), before)
})

test('every dot lies within the angles and rows of its lane', () => {
  assert.equal(Object.keys(layout.nodes).length, aiMapNodes.length)
  const lanes = new Map(layout.lanes.map((l) => [l.id, l]))
  for (const n of aiMapNodes) {
    const { orbit, line, t } = layout.nodes[n.id]
    const l = lanes.get(n.lane)!
    const turn = (((Math.atan2(orbit[1], orbit[0]) - l.a0) % TAU) + TAU) % TAU
    assert.ok(turn <= l.a1 - l.a0, `${n.id} is outside the angles of ${n.lane}`)
    assert.ok(line[1] >= l.t0 && line[1] <= l.t1, `${n.id} is outside the row of ${n.lane}`)
    assert.equal(t, yearOf(n.date))
    assert.equal(line[0], lineX(t))
    assert.ok(Math.abs(Math.hypot(...orbit) - radius(t)) < 1e-6, n.id)
  }
})

test('radius order equals date order', () => {
  const sorted = aiMapNodes.slice().sort((a, b) => yearOf(a.date) - yearOf(b.date))
  for (let i = 1; i < sorted.length; i++) {
    const [p, q] = [sorted[i - 1], sorted[i]]
    const d = Math.hypot(...layout.nodes[q.id].orbit) - Math.hypot(...layout.nodes[p.id].orbit)
    assert.ok(d > -1e-6, `${p.id} is outside ${q.id}`)
  }
})

test('at scale 0.4 no two dots overlap in orbit', () => {
  const dots = Object.entries(layout.nodes)
  const hits: string[] = []
  for (let i = 0; i < dots.length; i++)
    for (let j = i + 1; j < dots.length; j++) {
      const [[a, p], [b, q]] = [dots[i], dots[j]]
      const d = Math.hypot(p.orbit[0] - q.orbit[0], p.orbit[1] - q.orbit[1]) * 0.4
      if (d < p.r + q.r) hits.push(`${a} ${b} ${d.toFixed(1)} < ${p.r + q.r}`)
    }
  assert.deepEqual(hits, [])
})
