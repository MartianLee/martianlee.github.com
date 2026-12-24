'use client'

import { useId, useMemo, useState } from 'react'
import { useLanguage } from '@/components/LanguageProvider'
import { useUI } from '@/components/useUI'
import { searchNodes } from '@/lib/ai-map/graph'
import type { AiMapLane, AiMapNode } from '@/lib/ai-map/types'
import { fill } from '@/lib/ui-strings'

/** A combobox. It searches every entry: opening one brings its lane and time back. */
export default function AiMapSearch({
  lanes,
  nodes,
  onPick,
}: {
  lanes: AiMapLane[]
  nodes: AiMapNode[]
  onPick(id: string): void
}) {
  const { lang } = useLanguage()
  const { aiMap } = useUI()
  const uid = useId()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const results = useMemo(() => searchNodes(nodes, query).slice(0, 8), [nodes, query])

  const asked = open && query.trim() !== ''
  const expanded = asked && results.length > 0
  const none = asked && !results.length ? fill(aiMap.search.none, { q: query.trim() }) : ''

  const choose = (id: string) => {
    setOpen(false)
    // on a touch screen the keyboard would stay up and cover the panel
    if (matchMedia('(pointer: coarse)').matches) (document.activeElement as HTMLElement).blur()
    onPick(id)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    // while an IME is composing, Enter and the arrows belong to it
    if (e.nativeEvent.isComposing) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const n = results.length
      if (!expanded) {
        setOpen(true)
        setActive(0)
      } else setActive((active + (e.key === 'ArrowDown' ? 1 : n - 1)) % n)
    } else if (e.key === 'Enter' && expanded) {
      e.preventDefault()
      choose(results[active].id)
    } else if (e.key === 'Escape' && asked) {
      // also tells the page's Escape handler to leave the selection alone
      e.preventDefault()
      setOpen(false)
    }
  }

  return (
    <div className="aim-search">
      <input
        type="search"
        role="combobox"
        aria-label={aiMap.search.label}
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={`${uid}list`}
        aria-activedescendant={expanded ? `${uid}${results[active].id}` : undefined}
        placeholder={aiMap.search.placeholder}
        autoComplete="off"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
          setActive(0)
        }}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {/* pressing inside the popup must not take the focus from the input */}
      <div
        className="aim-pop"
        role="presentation"
        hidden={!asked}
        onMouseDown={(e) => e.preventDefault()}
      >
        <ul id={`${uid}list`} role="listbox" aria-label={aiMap.search.label} hidden={!expanded}>
          {results.map((n, i) => (
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- the input handles the keys
            <li
              key={n.id}
              id={`${uid}${n.id}`}
              role="option"
              aria-selected={i === active}
              style={{ '--c': lanes.find((l) => l.id === n.lane)?.color } as React.CSSProperties}
              onClick={() => choose(n.id)}
            >
              {n.name}
              <small>{n.date.replaceAll('-', '.')}</small>
            </li>
          ))}
        </ul>
        {none && <p aria-hidden="true">{none}</p>}
      </div>
      <p className="aim-vh" role="status">
        {none}
      </p>
    </div>
  )
}
