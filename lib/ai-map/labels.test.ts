import { test } from 'node:test'
import assert from 'node:assert/strict'
import { aiMapLanes, aiMapNodes } from '../../data/aiMap.ts'
import { buildGraph } from './graph.ts'
import { Y1, layoutMap, radius } from './layout.ts'
import { labelRank, orbitObstacles, placeLabels } from './labels.ts'
import type { Box, LabelItem } from './labels.ts'
import type { AiMapLang } from './types.ts'

const layout = layoutMap(aiMapLanes, aiMapNodes)
const graph = buildGraph(aiMapNodes)

/** the orbit as fit() shows it in a window of this size */
function orbit(width: number, height: number, lang: AiMapLang) {
  const k = (Math.min(width, height) / 2 - 40) / radius(Y1)
  const centre: [number, number] = [width / 2, height / 2]
  const items: LabelItem[] = []
  const dots: { id: string; box: Box }[] = []
  for (const n of aiMapNodes) {
    const p = layout.nodes[n.id]
    const x = p.orbit[0] * k + centre[0]
    const y = p.orbit[1] * k + centre[1]
    dots.push({ id: n.id, box: [x - p.r - 2, y - p.r - 2, x + p.r + 2, y + p.r + 2] })
    items.push({
      id: n.id,
      x,
      y,
      r: p.r,
      weight: n.weight,
      width: n.name.length * (n.weight === 3 ? 7.9 : 6.5),
      rank: labelRank({
        weight: n.weight,
        posts: n.posts.length,
        children: graph.children.get(n.id)?.length ?? 0,
      }),
      must: n.weight === 3,
    })
  }
  const lanes = aiMapLanes.map((l, i) => ({ ...layout.lanes[i], name: l.name[lang] }))
  const obstacles = orbitObstacles(lanes, lang === 'ko' ? 13 : 9, centre, k)
  return placeLabels(items, dots, obstacles, { width, height, centre })
}

const overlap = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]

for (const lang of ['en', 'ko'] as const)
  test(`orbit at 1060x738 (${lang}): boxes never overlap, every weight-3 name is placed`, () => {
    const places = orbit(1060, 738, lang)
    const boxes = [...places.entries()]
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++)
        assert.ok(!overlap(boxes[i][1].box, boxes[j][1].box), `${boxes[i][0]} ${boxes[j][0]}`)
    const missing = aiMapNodes.filter((n) => n.weight === 3 && !places.has(n.id)).map((n) => n.id)
    assert.deepEqual(missing, [])
  })

test('a label with no near room goes on a leader line only when it must', () => {
  const item = { id: 'a', x: 100, y: 100, r: 5, weight: 3 as const, width: 40, rank: 1 }
  const wall: Box[] = [[80, 80, 125, 120]]
  const opts = { width: 400, height: 300 }
  assert.equal(placeLabels([{ ...item, must: false }], [], wall, opts).size, 0)
  const far = placeLabels([{ ...item, must: true }], [], wall, opts).get('a')!
  assert.ok(far.lead)
  assert.ok(!overlap(far.box, wall[0]))
})
