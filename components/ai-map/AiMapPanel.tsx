'use client'

import { forwardRef } from 'react'
import { useLanguage } from '@/components/LanguageProvider'
import PostLink from '@/components/PostLink'
import { useUI } from '@/components/useUI'
import type { Graph } from '@/lib/ai-map/graph'
import type { AiMapEdge, AiMapLane, AiMapNode, MapView, PostRef } from '@/lib/ai-map/types'

/** good first stops, offered while nothing is selected */
const STARTS = ['chatgpt', 'mcp', 'claude-code', 'o1'] as const

/** keyboard: the link was activated without a pointer, so focus should follow to the panel */
type Open = (id: string, keyboard: boolean) => void

/** A real #id link. A plain click is handled here so the hash is replaced instead of pushed. */
export function EntryLink({
  id,
  onOpen,
  className,
  style,
  children,
}: {
  id: string
  onOpen: Open
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}) {
  return (
    <a
      href={`#${id}`}
      className={className}
      style={style}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        onOpen(id, e.detail === 0)
      }}
    >
      {children}
    </a>
  )
}

interface Props {
  lanes: AiMapLane[]
  graph: Graph
  posts: Record<string, PostRef>
  view: MapView | null
  selected: string | null
  onOpen: Open
  onClear(): void
}

const AiMapPanel = forwardRef<HTMLElement, Props>(function AiMapPanel(
  { lanes, graph, posts, view, selected, onOpen, onClear },
  ref
) {
  const { lang } = useLanguage()
  const { aiMap } = useUI()
  const node = selected ? graph.byId.get(selected) : undefined
  const colour = (n: AiMapNode) =>
    ({ '--c': lanes.find((l) => l.id === n.lane)?.color }) as React.CSSProperties

  const row = (id: string, small: string) => {
    const other = graph.byId.get(id)
    if (!other) return null
    return (
      <li key={id}>
        <EntryLink id={id} onOpen={onOpen} className="aim-lk" style={colour(other)}>
          <b>{other.name}</b>
          <small>{small}</small>
        </EntryLink>
      </li>
    )
  }

  const section = (title: string, edges: (AiMapEdge & { other: string })[]) =>
    edges.length > 0 && (
      <>
        <h3>{title}</h3>
        <ul>
          {edges.map((e) =>
            row(e.other, e.note[lang] + (e.evidence === 'inferred' ? ` (${aiMap.inferred})` : ''))
          )}
        </ul>
      </>
    )

  const body = () => {
    if (!node) {
      return (
        <>
          <h2 tabIndex={-1}>{aiMap.startTitle}</h2>
          <p>
            {aiMap.startIntro}{' '}
            {view ? (
              aiMap.way[view]
            ) : (
              // before the width is known, CSS picks the sentence for the layout that is about to be drawn
              <>
                <span className="aim-wide">{aiMap.way.orbit}</span>
                <span className="aim-narrow">{aiMap.way.line}</span>
              </>
            )}{' '}
            {aiMap.startOpen}
          </p>
          <ul>{STARTS.map((id) => row(id, aiMap.starts[id]))}</ul>
          <h3>{aiMap.readTitle}</h3>
          <p>{aiMap.read}</p>
        </>
      )
    }
    const from = node.from.map((e) => ({ ...e, other: e.id }))
    const to = (graph.children.get(node.id) ?? []).map((e) => ({ ...e, other: e.to }))
    const lineage = (e: AiMapEdge) => e.relation === 'lineage'
    return (
      <>
        <button type="button" className="aim-clear" onClick={onClear}>
          {aiMap.clear}
        </button>
        <h2 tabIndex={-1}>{node.name}</h2>
        <p className="aim-meta" style={colour(node)}>
          <i aria-hidden="true" />
          <b>{node.date.replaceAll('-', '.')}</b> · {node.by} ·{' '}
          {lanes.find((l) => l.id === node.lane)?.name[lang]}
        </p>
        <p>{node.what[lang]}</p>
        <h3>{aiMap.why}</h3>
        <p>{node.why[lang]}</p>
        {node.posts.length > 0 && (
          <>
            <h3>{aiMap.posts}</h3>
            {node.posts.map((slug) => (
              <PostLink key={slug} slug={slug} className="aim-out">
                {posts[slug].title[lang]}
              </PostLink>
            ))}
          </>
        )}
        {section(aiMap.from, from.filter(lineage))}
        {section(aiMap.to, to.filter(lineage))}
        {section(
          aiMap.compare,
          [...from, ...to].filter((e) => !lineage(e))
        )}
        <h3>{aiMap.sources}</h3>
        {node.sources.map((s) => (
          <a key={s.url} href={s.url} className="aim-out">
            {s.title}
          </a>
        ))}
      </>
    )
  }

  return (
    <aside className="aim-panel" ref={ref} aria-label={aiMap.panelLabel}>
      <div key={node?.id ?? ''}>{body()}</div>
    </aside>
  )
})

export default AiMapPanel
