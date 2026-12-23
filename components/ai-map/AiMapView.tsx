'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import HorizonBand from '@/components/HorizonBand'
import { useLanguage } from '@/components/LanguageProvider'
import { useUI } from '@/components/useUI'
import { buildGraph } from '@/lib/ai-map/graph'
import type { AiMapLane, AiMapNode, MapLayout, MapView, PostRef } from '@/lib/ai-map/types'
import { fill } from '@/lib/ui-strings'
import AiMapCanvas, { type AiMapCanvasHandle } from './AiMapCanvas'
import AiMapControls, { AiMapZoom } from './AiMapControls'
import AiMapList from './AiMapList'
import AiMapPanel from './AiMapPanel'

const PHONE = '(max-width: 639.98px)'
/** the panel sits below the map */
const STACKED = '(max-width: 980px)'

const scrollBehavior = (): ScrollBehavior =>
  matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'

interface Props {
  lanes: AiMapLane[]
  nodes: AiMapNode[]
  layout: MapLayout
  posts: Record<string, PostRef>
  updated: string
}

export default function AiMapView({ lanes, nodes, layout, posts, updated }: Props) {
  const { lang } = useLanguage()
  const ui = useUI()
  const graph = useMemo(() => buildGraph(nodes), [nodes])
  // null until the first client effect: the exported HTML cannot know the width, and the engine is only created once
  const [view, setView] = useState<MapView | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const chosen = useRef(false)
  const canvas = useRef<AiMapCanvasHandle>(null)
  const chart = useRef<HTMLElement>(null)
  const panel = useRef<HTMLElement>(null)
  const current = useRef<string | null>(null)
  const focusPanel = useRef(false)

  const focusHeading = useCallback(
    () => panel.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true }),
    []
  )

  /** Unknown ids, "constructor" included, and the empty string clear the selection. */
  const select = useCallback(
    (id: string | null, { focus = false, write = true } = {}) => {
      const next = id && graph.byId.has(id) ? id : null
      // the panel's content is replaced, so a focus inside it has to be put back on the new heading
      focusPanel.current = focus || !!panel.current?.contains(document.activeElement)
      if (next === current.current && focus) focusHeading()
      current.current = next
      setSelected(next)
      if (write) {
        const url = next ? `#${next}` : location.pathname + location.search
        history.replaceState(null, '', url)
      }
    },
    [graph, focusHeading]
  )

  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0
    if (focusPanel.current) focusHeading()
    focusPanel.current = false
  }, [selected, focusHeading])

  useEffect(() => {
    const phone = matchMedia(PHONE)
    const fromHash = () => select(location.hash.slice(1), { write: false })
    const onResize = () => {
      if (!chosen.current) setView(phone.matches ? 'line' : 'orbit')
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && current.current) select(null)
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
  }, [select])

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
      select(id)
      if (id) reveal()
    },
    [select, reveal]
  )

  const openFromList = useCallback(
    (id: string, keyboard: boolean) => {
      select(id, { focus: keyboard })
      if (matchMedia(STACKED).matches) reveal()
      else chart.current?.scrollIntoView({ behavior: scrollBehavior() })
    },
    [select, reveal]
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
        />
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
          <AiMapPanel
            ref={panel}
            lanes={lanes}
            graph={graph}
            posts={posts}
            view={view}
            selected={selected}
            onOpen={(id, keyboard) => {
              select(id, { focus: keyboard })
              reveal()
            }}
            onClear={() => {
              select(null)
              if (matchMedia(STACKED).matches) {
                chart.current?.scrollIntoView({ behavior: scrollBehavior() })
              }
            }}
          />
        </div>
        <p className="aim-vh" role="status">
          {selected ? graph.byId.get(selected)?.name : ''}
        </p>
      </section>
      <AiMapList
        lanes={lanes}
        nodes={nodes}
        posts={posts}
        updated={updated}
        onOpen={openFromList}
      />
    </div>
  )
}
