'use client'

import { useLanguage } from '@/components/LanguageProvider'
import { useUI } from '@/components/useUI'
import { FIRST_MONTH, LAST_MONTH } from '@/lib/ai-map/state'
import { fill } from '@/lib/ui-strings'

export default function AiMapTimebar({
  month,
  playing,
  count,
  onToggle,
  onMonth,
}: {
  month: number
  playing: boolean
  /** entries on the map right now */
  count: number
  onToggle(): void
  onMonth(month: number): void
}) {
  const { lang } = useLanguage()
  const { aiMap } = useUI()
  const year = Math.floor((month - 1) / 12)
  const m = month - year * 12
  const spoken = new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : 'en-US', {
    year: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(Date.UTC(year, m - 1, 1))
  return (
    <div className="aim-time aim-jsonly">
      <button type="button" onClick={onToggle}>
        {playing ? aiMap.time.pause : aiMap.time.play}
      </button>
      <b>
        {year}.{String(m).padStart(2, '0')}
      </b>
      <input
        type="range"
        min={FIRST_MONTH}
        max={LAST_MONTH}
        step={1}
        value={month}
        aria-label={aiMap.time.label}
        aria-valuetext={spoken}
        onChange={(e) => onMonth(Number(e.target.value))}
      />
      <span>{fill(aiMap.time.shown, { n: count })}</span>
    </div>
  )
}
