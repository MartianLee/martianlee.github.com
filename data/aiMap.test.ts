import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { aiMapLanes, aiMapNodes, aiMapStories } from './aiMap.ts'

const byId = new Map(aiMapNodes.map((n) => [n.id, n]))
const edges = aiMapNodes.flatMap((n) => n.from.map((e) => ({ ...e, to: n })))

test('ids are unique kebab-case and lanes exist', () => {
  assert.equal(byId.size, aiMapNodes.length)
  const lanes = new Set(aiMapLanes.map((l) => l.id))
  for (const n of aiMapNodes) {
    assert.match(n.id, /^[a-z0-9]+(-[a-z0-9]+)*$/)
    assert.ok(lanes.has(n.lane), n.id)
    assert.match(n.date, /^20\d\d-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/, n.id)
    assert.ok(n.name.length <= 22, `${n.id}: name is ${n.name.length} characters`)
  }
})

test('every relation and path step points to an entry', () => {
  for (const e of edges) assert.ok(byId.has(e.id), `${e.id} > ${e.to.id}`)
  for (const s of aiMapStories) for (const t of s.steps) assert.ok(byId.has(t.id), t.id)
})

test('relations run forward in time and have no cycle', () => {
  for (const e of edges) {
    // a month-only date stands for the whole month, so compare at the coarser precision
    const from = byId.get(e.id)!.date
    const len = Math.min(from.length, e.to.date.length)
    assert.ok(from.slice(0, len) <= e.to.date.slice(0, len), `${e.id} is later than ${e.to.id}`)
  }
  const state = new Map<string, 'open' | 'done'>()
  const visit = (id: string) => {
    assert.notEqual(state.get(id), 'open', `cycle through ${id}`)
    if (state.has(id)) return
    state.set(id, 'open')
    for (const e of byId.get(id)!.from) visit(e.id)
    state.set(id, 'done')
  }
  for (const n of aiMapNodes) visit(n.id)
})

test('entries and documented relations have an https source', () => {
  for (const n of aiMapNodes) {
    assert.ok(n.sources.length > 0, n.id)
    for (const s of n.sources) assert.match(s.url, /^https:\/\//, n.id)
  }
  for (const e of edges)
    if (e.evidence === 'documented')
      assert.match(e.source ?? '', /^https:\/\//, `${e.id} > ${e.to.id} has no source`)
})

test('linked posts exist in both languages and are published', () => {
  for (const slug of new Set(aiMapNodes.flatMap((n) => n.posts)))
    for (const ext of ['.mdx', '.en.mdx']) {
      const file = new URL(`./posts/${slug}${ext}`, import.meta.url)
      assert.ok(existsSync(file), slug + ext)
      assert.doesNotMatch(readFileSync(file, 'utf8').split('\n---')[0], /^draft:\s*true/m, slug)
    }
})

test('Korean text is formal speech', () => {
  for (const n of aiMapNodes)
    for (const t of [n.what.ko, n.why.ko]) assert.ok(t.endsWith('니다.'), `${n.id}: ${t}`)
  for (const s of aiMapStories)
    for (const t of s.steps) assert.ok(t.say.ko.endsWith('니다.'), t.say.ko)
})
