import { test } from 'node:test'
import assert from 'node:assert/strict'
import { aiMapNodes } from '../../data/aiMap.ts'
import { buildGraph, edgeKey, litFor, searchNodes } from './graph.ts'
import type { AiMapEdge, AiMapNode } from './types.ts'

const node = (id: string, from: [string, AiMapEdge['relation']][] = []): AiMapNode => ({
  id,
  name: id,
  date: '2024-01',
  lane: 'models',
  by: 'x',
  weight: 1,
  what: { en: '', ko: '' },
  why: { en: '', ko: '' },
  from: from.map(([p, relation]) => ({
    id: p,
    relation,
    evidence: 'inferred',
    note: { en: '', ko: '' },
  })),
  sources: [],
  posts: [],
})

test('the graph lists the children of an entry', () => {
  const g = buildGraph([node('a'), node('b', [['a', 'lineage']]), node('c', [['a', 'response']])])
  assert.deepEqual(
    g.children.get('a')!.map((e) => [e.to, e.relation]),
    [
      ['b', 'lineage'],
      ['c', 'response'],
    ]
  )
  assert.equal(g.byId.get('b')!.name, 'b')
})

test('lit: all lineage ancestors, direct children and response neighbours, nothing further', () => {
  const g = buildGraph([
    node('root'),
    node('mid', [['root', 'lineage']]),
    node('rivalRoot'),
    node('rival', [['rivalRoot', 'lineage']]),
    node('me', [
      ['mid', 'lineage'],
      ['rival', 'response'],
    ]),
    node('kid', [['me', 'lineage']]),
    node('grandkid', [['kid', 'lineage']]),
    node('versus', [['me', 'response']]),
  ])
  const { nodes, edges } = litFor(g, 'me')
  assert.deepEqual([...nodes].sort(), ['kid', 'me', 'mid', 'rival', 'root', 'versus'])
  assert.deepEqual(
    [...edges].sort(),
    [
      edgeKey('me', 'kid'),
      edgeKey('me', 'versus'),
      edgeKey('mid', 'me'),
      edgeKey('rival', 'me'),
      edgeKey('root', 'mid'),
    ].sort()
  )
  assert.equal(litFor(g, 'nothing').nodes.size, 0)
})

test('deepseek-r1 does not light the ancestors of what it was compared with', () => {
  const g = buildGraph(aiMapNodes)
  const lineage = (id: string, out = new Set<string>()) => {
    out.add(id)
    for (const e of g.byId.get(id)!.from) if (e.relation === 'lineage') lineage(e.id, out)
    return out
  }
  const mine = lineage('deepseek-r1')
  const rivals = g.byId.get('deepseek-r1')!.from.filter((e) => e.relation === 'response')
  const near = new Set((g.children.get('deepseek-r1') ?? []).map((e) => e.to))
  for (const e of rivals) near.add(e.id)
  const onlyByResponse = rivals
    .flatMap((e) => [...lineage(e.id)])
    .filter((id) => !mine.has(id) && !near.has(id))
  assert.ok(onlyByResponse.length > 0, 'the data no longer has such an ancestor')
  const lit = litFor(g, 'deepseek-r1').nodes
  for (const id of onlyByResponse) assert.ok(!lit.has(id), id)
})

test('search: names beat descriptions, both languages, nothing for nonsense', () => {
  assert.equal(searchNodes(aiMapNodes, 'mcp')[0].name, 'MCP')
  assert.equal(searchNodes(aiMapNodes, '  MCP ')[0].name, 'MCP')
  const ko = searchNodes(aiMapNodes, '문서를 찾아')
  assert.ok(ko.some((n) => n.id === 'rag'))
  assert.deepEqual(searchNodes(aiMapNodes, 'zzz'), [])
  assert.deepEqual(searchNodes(aiMapNodes, '   '), [])
})
