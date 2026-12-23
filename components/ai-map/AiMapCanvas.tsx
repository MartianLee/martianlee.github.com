'use client'

import { useEffect, useImperativeHandle, useRef } from 'react'
import type { Ref } from 'react'
import { createMap } from '@/lib/ai-map/engine'
import type { MapEngine } from '@/lib/ai-map/engine'
import { Y1 } from '@/lib/ai-map/layout'
import type {
  AiMapLane,
  AiMapLang,
  AiMapNode,
  LaneId,
  MapLayout,
  MapView,
} from '@/lib/ai-map/types'

export interface AiMapCanvasProps {
  lanes: AiMapLane[]
  nodes: AiMapNode[]
  layout: MapLayout
  view: MapView
  lang: AiMapLang
  /** accessible name of the map */
  label: string
  selected: string | null
  hidden?: Set<LaneId>
  until?: number
  playing?: boolean
  route?: { ids: string[]; step: number } | null
  onPick(id: string | null): void
}

export interface AiMapCanvasHandle {
  zoom(factor: number): void
  fit(): void
}

/** Fills its parent. */
export default function AiMapCanvas({
  ref,
  lanes,
  nodes,
  layout,
  view,
  lang,
  label,
  selected,
  hidden,
  until = Y1,
  playing,
  route = null,
  onPick,
}: AiMapCanvasProps & { ref?: Ref<AiMapCanvasHandle> }) {
  const svg = useRef<SVGSVGElement>(null)
  const engine = useRef<MapEngine | null>(null)
  const latest = useRef({ view, lang, onPick })

  useEffect(() => {
    latest.current = { view, lang, onPick }
  })

  // Effects run in order: the engine exists before the ones below hand it the current props.
  useEffect(() => {
    const map = createMap(svg.current!, {
      lanes,
      nodes,
      layout,
      view: latest.current.view,
      lang: latest.current.lang,
      onPick: (id) => latest.current.onPick(id),
    })
    engine.current = map
    return () => {
      map.destroy()
      engine.current = null
    }
  }, [lanes, nodes, layout])

  // What is visible comes before what is selected, so that picking finds its dot.
  useEffect(() => engine.current?.setLang(lang), [lanes, nodes, layout, lang])
  useEffect(() => engine.current?.setView(view), [lanes, nodes, layout, view])
  useEffect(() => engine.current?.setHidden(hidden ?? new Set()), [lanes, nodes, layout, hidden])
  useEffect(() => engine.current?.setUntil(until, playing), [lanes, nodes, layout, until, playing])
  useEffect(() => engine.current?.setRoute(route), [lanes, nodes, layout, route])
  useEffect(() => engine.current?.select(selected), [lanes, nodes, layout, selected])

  useImperativeHandle(
    ref,
    () => ({
      zoom: (factor) => engine.current?.zoom(factor),
      fit: () => engine.current?.fit(),
    }),
    []
  )

  return (
    <svg
      ref={svg}
      className="aim-svg"
      role="group"
      aria-label={label}
      width="100%"
      height="100%"
      style={{ display: 'block' }}
    />
  )
}
