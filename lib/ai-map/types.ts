export type AiMapLang = 'en' | 'ko'
export type Text = { en: string; ko: string }
export type LaneId =
  'models' | 'training' | 'runtime' | 'media' | 'context' | 'protocols' | 'agents'

export interface AiMapLane {
  id: LaneId
  name: Text
  color: string
}

export interface AiMapEdge {
  /** the earlier entry */
  id: string
  /** lineage: builds on it. response: an alternative to it, or compared with it. */
  relation: 'lineage' | 'response'
  /** documented: a source states the relation. inferred: an editorial reading. */
  evidence: 'documented' | 'inferred'
  /** the page that states the relation; required when documented */
  source?: string
  note: Text
}

export interface AiMapNode {
  /** becomes the #hash of the entry: never change it after a release */
  id: string
  name: string
  /** YYYY-MM-DD, or YYYY-MM when the day is not known */
  date: string
  lane: LaneId
  by: string
  weight: 1 | 2 | 3
  what: Text
  why: Text
  from: AiMapEdge[]
  sources: { title: string; url: string }[]
  /** post slugs; titles are read from Contentlayer at build time */
  posts: string[]
}

export interface AiMapStory {
  title: Text
  sub: Text
  steps: { id: string; say: Text }[]
}

export type MapView = 'orbit' | 'line'
export type Point = [number, number]

/** Plain, serialisable: computed once at build time and handed to the client. */
export interface MapLayout {
  /** t: decimal year, r: dot radius in screen px */
  nodes: Record<string, { t: number; r: number; orbit: Point; line: Point }>
  lanes: { id: LaneId; a0: number; a1: number; t0: number; t1: number }[]
  /** size of the timeline in map units */
  width: number
  height: number
}

export interface PostRef {
  slug: string
  title: Text
}
