'use client'

import { useLanguage } from '@/components/LanguageProvider'
import { useUI } from '@/components/useUI'
import type { AiMapLane, LaneId, MapView } from '@/lib/ai-map/types'

export default function AiMapControls({
  lanes,
  view,
  onView,
  hidden,
  onLane,
  children,
}: {
  lanes: AiMapLane[]
  view: MapView | null
  onView(view: MapView): void
  hidden: ReadonlySet<LaneId>
  onLane(id: LaneId): void
  children?: React.ReactNode
}) {
  const { lang } = useLanguage()
  const { aiMap } = useUI()
  return (
    <div className="aim-bar">
      <div className="aim-seg" role="group" aria-label={aiMap.viewLabel}>
        {(['orbit', 'line'] as const).map((v) => (
          <button key={v} type="button" aria-pressed={v === view} onClick={() => onView(v)}>
            {aiMap.views[v]}
          </button>
        ))}
      </div>
      <ul className="aim-key" aria-label={aiMap.keyLabel}>
        {lanes.map((l) => (
          <li key={l.id} style={{ '--c': l.color } as React.CSSProperties}>
            <button type="button" aria-pressed={!hidden.has(l.id)} onClick={() => onLane(l.id)}>
              {l.name[lang]}
            </button>
          </li>
        ))}
      </ul>
      {children}
    </div>
  )
}

export function AiMapZoom({ onZoom, onFit }: { onZoom(factor: number): void; onFit(): void }) {
  const { aiMap } = useUI()
  return (
    <div className="aim-zoom">
      <button type="button" aria-label={aiMap.zoomIn} onClick={() => onZoom(1.5)}>
        +
      </button>
      <button type="button" aria-label={aiMap.zoomOut} onClick={() => onZoom(1 / 1.5)}>
        −
      </button>
      <button type="button" onClick={onFit}>
        {aiMap.fit}
      </button>
    </div>
  )
}
