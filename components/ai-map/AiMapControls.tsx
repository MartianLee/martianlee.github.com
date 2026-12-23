'use client'

import { useLanguage } from '@/components/LanguageProvider'
import { useUI } from '@/components/useUI'
import type { AiMapLane, MapView } from '@/lib/ai-map/types'

export default function AiMapControls({
  lanes,
  view,
  onView,
}: {
  lanes: AiMapLane[]
  view: MapView | null
  onView(view: MapView): void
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
            {l.name[lang]}
          </li>
        ))}
      </ul>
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
