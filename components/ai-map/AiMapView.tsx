'use client'

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import HorizonBand from '@/components/HorizonBand'
import { useLanguage } from '@/components/LanguageProvider'
import { useUI } from '@/components/useUI'
import { buildGraph } from '@/lib/ai-map/graph'
import { createReducer, initialState, isAway, monthOf, untilOf } from '@/lib/ai-map/state'
import type { MapAction } from '@/lib/ai-map/state'
import type {
  AiMapLane,
  AiMapNode,
  AiMapStory,
  LaneId,
  MapLayout,
  MapView,
  PostRef,
} from '@/lib/ai-map/types'
import { fill } from '@/lib/ui-strings'
import AiMapCanvas, { type AiMapCanvasHandle } from './AiMapCanvas'
import AiMapControls, { AiMapZoom } from './AiMapControls'
import AiMapList from './AiMapList'
import AiMapPanel from './AiMapPanel'
import AiMapSearch from './AiMapSearch'
import AiMapTimebar from './AiMapTimebar'

// playback changes the state several times a second, and none of it concerns the list
const EntryList = memo(AiMapList)

const PHONE = '(max-width: 639.98px)'
/** the panel sits below the map */
const STACKED = '(max-width: 980px)'
/** where an action sends the focus: the panel's heading, or the path's next button */
type Focus = 'heading' | 'next'

const scrollBehavior = (): ScrollBehavior =>
  matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'

interface Props {
  lanes: AiMapLane[]
  nodes: AiMapNode[]
  stories: AiMapStory[]
  layout: MapLayout
  posts: Record<string, PostRef>
  updated: string
}

export default function AiMapView({ lanes, nodes, stories, layout, posts, updated }: Props) {
  const { lang } = useLanguage()
  const ui = useUI()
  const graph = useMemo(() => buildGraph(nodes), [nodes])
  // null until the first client effect: the exported HTML cannot know the width, and the engine is only created once
  const [view, setView] = useState<MapView | null>(null)
  const reducer = useMemo(() => createReducer(nodes, stories), [nodes, stories])
  const [state, setState] = useState(initialState)
  const { selected, path, hidden, month, playing } = state
  const chosen = useRef(false)
  const canvas = useRef<AiMapCanvasHandle>(null)
  const chart = useRef<HTMLElement>(null)
  const panel = useRef<HTMLElement>(null)
  // the state the next action starts from: several can arrive before React renders
  const current = useRef(initialState)
  const focusNext = useRef<Focus | 'keep' | null>(null)

  const moveFocus = useCallback(() => {
    const target = focusNext.current
    const el = panel.current
    focusNext.current = null
    if (!target || !el) return
    // 'keep': focus stays where it was, unless that element is gone
    if (target === 'keep' && el.contains(document.activeElement)) return
    el.querySelector<HTMLElement>(target === 'next' ? '[data-next]' : 'h2')?.focus({
      preventScroll: true,
    })
  }, [])

  /** Unknown ids, "constructor" included, and the empty string clear the selection. */
  const act = useCallback(
    (action: MapAction, { focus, write = true }: { focus?: Focus; write?: boolean } = {}) => {
      const prev = current.current
      const next = reducer(prev, action)
      focusNext.current = focus ?? (panel.current?.contains(document.activeElement) ? 'keep' : null)
      current.current = next
      if (next === prev) return moveFocus()
      setState(next)
      if (write && next.selected !== prev.selected) {
        const url = next.selected ? `#${next.selected}` : location.pathname + location.search
        history.replaceState(null, '', url)
      }
    },
    [reducer, moveFocus]
  )

  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0
  }, [selected])
  useLayoutEffect(moveFocus, [state, moveFocus])

  useEffect(() => {
    const phone = matchMedia(PHONE)
    const fromHash = () => act({ type: 'pick', id: location.hash.slice(1) }, { write: false })
    const onResize = () => {
      if (!chosen.current) setView(phone.matches ? 'line' : 'orbit')
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.target instanceof HTMLInputElement) return
      if (current.current.selected || current.current.path) act({ type: 'pick', id: null })
    }
    if (location.hash.length > 1) fromHash()
    onResize()
    phone.addEventListener('change', onResize)
    addEventListener('hashchange', fromHash)
    addEventListener('keydown', onKey)
    return () => {
      phone.removeEventListener('change', onResize)
      removeEventListener('hashchange', fromHash)
      removeEventListener('keydown', onKey)
    }
  }, [act])

  useEffect(() => {
    if (!playing) return
    const byYear = matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setInterval(() => act({ type: 'tick', byYear }), byYear ? 1200 : 280)
    return () => clearInterval(timer)
  }, [playing, act])

  const away = isAway(state, stories)
  const route = useMemo(
    () =>
      path && !away ? { ids: stories[path.story].steps.map((s) => s.id), step: path.step } : null,
    [path, away, stories]
  )
  const count = useMemo(
    () => nodes.filter((n) => !hidden.has(n.lane) && monthOf(n.date) <= month).length,
    [nodes, hidden, month]
  )
  const onPath = path && !away ? stories[path.story].steps : null
  const name = selected ? graph.byId.get(selected)?.name : ''

  /** Stacked layout: bring the panel into view once it holds the picked entry. */
  const reveal = useCallback(() => {
    requestAnimationFrame(() => {
      const el = panel.current
      if (!el || !matchMedia(STACKED).matches) return
      const { top } = el.getBoundingClientRect()
      if (top < 0 || top > innerHeight - 160) el.scrollIntoView({ behavior: scrollBehavior() })
    })
  }, [])

  const pickOnMap = useCallback(
    (id: string | null) => {
      // away from a path the map has no route, so it reports blank clicks: they keep the path open
      if (!id && current.current.path) return
      act({ type: 'pick', id })
      if (id) reveal()
    },
    [act, reveal]
  )

  const openFromList = useCallback(
    (id: string, keyboard: boolean) => {
      act({ type: 'pick', id }, { focus: keyboard ? 'heading' : undefined })
      if (matchMedia(STACKED).matches) reveal()
      else chart.current?.scrollIntoView({ behavior: scrollBehavior() })
    },
    [act, reveal]
  )

  return (
    <div className="rh-page">
      <HorizonBand
        variant="headline"
        title="AI Map"
        tele={<span>{fill(ui.aiMap.updated, { date: updated })}</span>}
        aside={<p className="aim-lede">{ui.aiMap.lede}</p>}
      />
      <noscript>
        <style>{'.aim-chart,.aim-jsonly{display:none}'}</style>
      </noscript>
      <section className="aim-chart" ref={chart} aria-label="AI Map">
        <AiMapControls
          lanes={lanes}
          view={view}
          onView={(v) => {
            chosen.current = true
            setView(v)
          }}
          hidden={hidden}
          onLane={(id: LaneId) => act({ type: 'lane', id })}
        >
          <AiMapSearch lanes={lanes} nodes={nodes} onPick={pickOnMap} />
        </AiMapControls>
        <div className="aim-stage">
          <div
            className="aim-port"
            data-view={view ?? undefined}
            // the timeline's full height on a phone, at the smallest scale the engine draws it (0.55)
            style={{ '--aim-line-h': `${layout.height * 0.55 + 50}px` } as React.CSSProperties}
          >
            {view && (
              <>
                <AiMapCanvas
                  ref={canvas}
                  lanes={lanes}
                  nodes={nodes}
                  layout={layout}
                  view={view}
                  lang={lang}
                  label={ui.aiMap.mapLabel}
                  selected={selected}
                  hidden={hidden as Set<LaneId>}
                  until={untilOf(month)}
                  playing={playing}
                  route={route}
                  onPick={pickOnMap}
                />
                <AiMapZoom
                  onZoom={(factor) => canvas.current?.zoom(factor)}
                  onFit={() => canvas.current?.fit()}
                />
                {view === 'orbit' && <p className="aim-hint">{ui.aiMap.hint}</p>}
              </>
            )}
          </div>
          <AiMapTimebar
            month={month}
            playing={playing}
            count={count}
            onToggle={() => act({ type: playing ? 'pause' : 'play' })}
            onMonth={(m) => act({ type: 'month', month: m })}
          />
          <AiMapPanel
            ref={panel}
            lanes={lanes}
            graph={graph}
            stories={stories}
            posts={posts}
            view={view}
            selected={selected}
            path={path}
            away={away}
            onOpen={(id, keyboard) => {
              act({ type: 'pick', id }, { focus: keyboard ? 'heading' : undefined })
              reveal()
            }}
            onClear={() => {
              act({ type: 'pick', id: null })
              if (matchMedia(STACKED).matches) {
                chart.current?.scrollIntoView({ behavior: scrollBehavior() })
              }
            }}
            onStart={(story) => {
              act({ type: 'path', story }, { focus: 'next' })
              reveal()
            }}
            onStep={(to) => {
              const finished = to >= stories[path!.story].steps.length
              act({ type: 'step', to }, { focus: finished ? 'heading' : undefined })
              if (!finished) reveal()
            }}
            onReturn={() => {
              act({ type: 'step', to: path!.step }, { focus: 'next' })
              reveal()
            }}
            onExit={() => act({ type: 'pick', id: null }, { focus: 'heading' })}
          />
        </div>
        <p className="aim-vh" role="status">
          {onPath && path
            ? `${path.step + 1} / ${onPath.length}: ${name}. ${onPath[path.step].say[lang]}`
            : name}
        </p>
      </section>
      <EntryList
        lanes={lanes}
        nodes={nodes}
        posts={posts}
        updated={updated}
        onOpen={openFromList}
      />
    </div>
  )
}
