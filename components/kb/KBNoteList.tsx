'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from '@/components/Link'
import { formatPostDate } from '@/lib/post-date'
import kbData from 'app/kb-data.json'
import type { KBData, KBPostEntry } from '@/components/kb/types'

const data = kbData as KBData

const STAGE_ICON: Record<string, string> = {
  seedling: '\u{1F331}',
  budding: '\u{1F33F}',
  evergreen: '\u{1F333}',
}

const TOPIC_PRIORITY: Record<string, number> = {
  'llm-research': 0,
  'ai-infrastructure': 1,
}

function relativeDate(dateStr: string, now: Date): string {
  const date = new Date(dateStr)
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  if (diffDays === 0) return 'today'
  if (diffDays === 1) return '1d ago'
  if (diffDays < 30) return `${diffDays}d ago`
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`
  return `${Math.floor(diffDays / 365)}y ago`
}

export default function KBNoteList() {
  const [activeTopic, setActiveTopic] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<'date' | 'connections'>('date')
  // "7d ago" depends on when it is read: the first render has to match the exported HTML, so it prints the date itself
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => setNow(new Date()), [])

  const filteredNotes = useMemo(() => {
    const notes: KBPostEntry[] = activeTopic
      ? data.postIndex.filter((p) => p.topic === activeTopic)
      : [...data.postIndex]

    if (sortBy === 'date') {
      notes.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    } else {
      notes.sort(
        (a, b) => (data.backlinks[b.slug]?.length || 0) - (data.backlinks[a.slug]?.length || 0)
      )
    }
    return notes
  }, [activeTopic, sortBy])

  return (
    <div className="flex h-full flex-col" style={{ color: 'var(--kb-text)' }}>
      {/* Header */}
      <div
        className="shrink-0 px-6 pt-6 pb-4"
        style={{ borderBottom: '1px solid var(--kb-border)' }}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1
            className="text-2xl font-normal tracking-tight"
            style={{ color: 'var(--kb-text-strong)', fontFamily: 'var(--font-family-serif)' }}
          >
            Knowledge Base
          </h1>
          <Link
            href="/kb/graph"
            title="See every note, its links and shared tags as a graph"
            className="inline-flex shrink-0 items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[var(--kb-accent-dim)]"
            style={{ borderColor: 'var(--kb-accent)', color: 'var(--kb-accent)' }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <circle cx="3" cy="8" r="2" />
              <circle cx="12" cy="3" r="2" />
              <circle cx="12" cy="13" r="2" />
              <path
                d="M4.6 7.1l5.8-3.2M4.6 8.9l5.8 3.2"
                stroke="currentColor"
                strokeWidth="1.2"
                fill="none"
              />
            </svg>
            Graph view
          </Link>
        </div>

        {/* Topic Filter Chips */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          <button
            onClick={() => setActiveTopic(null)}
            className={`rounded px-2 py-0.5 text-xs font-medium transition-colors ${
              activeTopic === null
                ? 'bg-[var(--kb-accent)] text-black'
                : 'bg-[var(--kb-surface-alt)] hover:bg-[var(--kb-accent-dim)]'
            }`}
          >
            All ({data.postIndex.length})
          </button>
          {[...data.topics]
            .sort((a, b) => {
              const pa = TOPIC_PRIORITY[a.id] ?? 99
              const pb = TOPIC_PRIORITY[b.id] ?? 99
              if (pa !== pb) return pa - pb
              return a.label.localeCompare(b.label)
            })
            .map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTopic(t.id === activeTopic ? null : t.id)}
                className={`rounded px-2 py-0.5 text-xs font-medium transition-colors ${
                  activeTopic === t.id
                    ? 'bg-[var(--kb-accent)] text-black'
                    : 'bg-[var(--kb-surface-alt)] hover:bg-[var(--kb-accent-dim)]'
                }`}
              >
                {t.label} ({t.count})
              </button>
            ))}
        </div>

        {/* Sort Controls */}
        <div
          className="flex items-center gap-3 text-[11px]"
          style={{ color: 'var(--kb-text-muted)' }}
        >
          <span>Sort:</span>
          <button
            onClick={() => setSortBy('date')}
            className={
              sortBy === 'date' ? 'text-[var(--kb-accent)]' : 'hover:text-[var(--kb-text)]'
            }
          >
            Recent
          </button>
          <button
            onClick={() => setSortBy('connections')}
            className={
              sortBy === 'connections' ? 'text-[var(--kb-accent)]' : 'hover:text-[var(--kb-text)]'
            }
          >
            Most Connected
          </button>
          <span className="ml-auto">{filteredNotes.length} notes</span>
        </div>
      </div>

      {/* Note List */}
      <div className="flex-1 overflow-y-auto">
        {filteredNotes.map((note) => {
          const backlinkCount = data.backlinks[note.slug]?.length || 0
          return (
            <Link
              key={note.slug}
              href={`/kb/${note.slug}`}
              className="group flex items-start gap-3 border-b px-6 py-3 transition-colors hover:bg-[var(--kb-accent-dim)]"
              style={{ borderColor: 'var(--kb-border)' }}
            >
              <span className="mt-0.5 shrink-0 text-sm">
                {STAGE_ICON[note.stage] || '\u{1F33F}'}
              </span>
              <div className="min-w-0 flex-1">
                <span
                  className="line-clamp-2 font-medium group-hover:text-[var(--kb-accent)]"
                  style={{ color: 'var(--kb-text-strong)' }}
                >
                  {note.title}
                </span>
                {note.summary && (
                  <p
                    className="mt-0.5 line-clamp-1 text-[11px]"
                    style={{ color: 'var(--kb-text-muted)' }}
                  >
                    {note.summary}
                  </p>
                )}
                <div
                  className="mt-1 flex items-center gap-2 text-[10px]"
                  style={{ color: 'var(--kb-text-muted)' }}
                >
                  <span>
                    {now ? relativeDate(note.date, now) : formatPostDate(note.date, 'en')}
                  </span>
                  {backlinkCount > 0 && (
                    <>
                      <span>&middot;</span>
                      <span>
                        {backlinkCount} backlink{backlinkCount > 1 ? 's' : ''}
                      </span>
                    </>
                  )}
                  {note.tags?.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded px-1 py-px"
                      style={{ background: 'var(--kb-surface-alt)' }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
