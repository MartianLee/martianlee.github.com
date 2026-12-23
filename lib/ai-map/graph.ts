import type { AiMapEdge, AiMapNode } from './types.ts'

export interface Graph {
  byId: Map<string, AiMapNode>
  children: Map<string, (AiMapEdge & { to: string })[]>
}

export function buildGraph(nodes: AiMapNode[]): Graph {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const children: Graph['children'] = new Map()
  for (const n of nodes)
    for (const e of n.from) {
      const list = children.get(e.id) ?? []
      list.push({ ...e, to: n.id })
      children.set(e.id, list)
    }
  return { byId, children }
}

export const edgeKey = (from: string, to: string) => `${from}>${to}`

/** all lineage ancestors, direct children, and response neighbours of an entry */
export function litFor(graph: Graph, id: string): { nodes: Set<string>; edges: Set<string> } {
  const nodes = new Set<string>()
  const edges = new Set<string>()
  const self = graph.byId.get(id)
  if (!self) return { nodes, edges }
  const up = (at: string) => {
    if (nodes.has(at)) return
    nodes.add(at)
    for (const e of graph.byId.get(at)?.from ?? []) if (e.relation !== 'response') up(e.id)
  }
  up(id)
  for (const at of nodes)
    for (const e of graph.byId.get(at)?.from ?? [])
      if (e.relation !== 'response') edges.add(edgeKey(e.id, at))
  for (const e of graph.children.get(id) ?? []) {
    nodes.add(e.to)
    edges.add(edgeKey(id, e.to))
  }
  for (const e of self.from)
    if (e.relation === 'response') {
      nodes.add(e.id)
      edges.add(edgeKey(e.id, id))
    }
  return { nodes, edges }
}

/** best match first; names beat descriptions; both languages */
export function searchNodes(nodes: AiMapNode[], query: string): AiMapNode[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const score = (n: AiMapNode) => {
    const name = n.name.toLowerCase()
    if (name.startsWith(q)) return 3
    if (name.includes(q)) return 2
    const text = [n.by, n.what.ko, n.what.en, n.why.ko, n.why.en].join(' ').toLowerCase()
    return text.includes(q) ? 1 : 0
  }
  return nodes
    .map((n) => ({ n, s: score(n) }))
    .filter((m) => m.s > 0)
    .sort((a, b) => b.s * 10 + b.n.weight - (a.s * 10 + a.n.weight))
    .map((m) => m.n)
}
