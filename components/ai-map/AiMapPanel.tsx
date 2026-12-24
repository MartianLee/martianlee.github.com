'use client'

import { forwardRef } from 'react'
import { useLanguage } from '@/components/LanguageProvider'
import PostLink from '@/components/PostLink'
import { useUI } from '@/components/useUI'
import type { Graph } from '@/lib/ai-map/graph'
import type { MapState } from '@/lib/ai-map/state'
import type {
  AiMapEdge,
  AiMapLane,
  AiMapNode,
  AiMapStory,
  MapView,
  PostRef,
} from '@/lib/ai-map/types'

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
  stories: AiMapStory[]
  posts: Record<string, PostRef>
  view: MapView | null
  selected: string | null
  path: MapState['path']
  /** reading another entry in the middle of the path */
  away: boolean
  onOpen: Open
  onClear(): void
  onStart(story: number): void
  onStep(to: number): void
  onReturn(): void
  onExit(): void
}

const AiMapPanel = forwardRef<HTMLElement, Props>(function AiMapPanel(
  {
    lanes,
    graph,
    stories,
    posts,
    view,
    selected,
    path,
    away,
    onOpen,
    onClear,
    onStart,
    onStep,
    onReturn,
    onExit,
  },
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

  // outside the keyed entry, so that its buttons stay mounted from step to step
  const pathBar = () => {
    if (!path) return null
    const { title, steps } = stories[path.story]
    const last = path.step === steps.length - 1
    return (
      <div className="aim-path">
        <div className="aim-pathhead">
          <b>{title[lang]}</b>
          <button type="button" onClick={onExit}>
            {aiMap.path.exit}
          </button>
        </div>
        {away ? (
          <button key="back" type="button" className="aim-back" onClick={onReturn}>
            {aiMap.path.back}
          </button>
        ) : (
          <>
            <div key="steps" className="aim-steps">
              <span>
                {path.step + 1} / {steps.length}
              </span>
              {/* aria-disabled, not disabled: stepping back to the start must not drop the focus */}
              <button
                type="button"
                aria-disabled={path.step === 0}
                onClick={() => path.step > 0 && onStep(path.step - 1)}
              >
                {aiMap.path.prev}
              </button>
              <button type="button" data-next onClick={() => onStep(path.step + 1)}>
                {last ? aiMap.path.finish : aiMap.path.next}
              </button>
            </div>
            <p>{steps[path.step].say[lang]}</p>
          </>
        )}
      </div>
    )
  }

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
          <ul>
            {stories.map((story, i) => (
              <li key={story.title.en}>
                <button type="button" className="aim-story" onClick={() => onStart(i)}>
                  <b>{story.title[lang]}</b>
                  <small>{story.sub[lang]}</small>
                </button>
              </li>
            ))}
          </ul>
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
        {!path && (
          <button type="button" className="aim-clear" onClick={onClear}>
            {aiMap.clear}
          </button>
        )}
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
      {pathBar()}
      <div key={node?.id ?? ''}>{body()}</div>
    </aside>
  )
})

export default AiMapPanel
