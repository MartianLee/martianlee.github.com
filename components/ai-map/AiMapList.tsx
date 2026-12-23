'use client'

import { useLanguage } from '@/components/LanguageProvider'
import PostLink from '@/components/PostLink'
import { useUI } from '@/components/useUI'
import type { AiMapLane, AiMapNode, PostRef } from '@/lib/ai-map/types'
import { fill } from '@/lib/ui-strings'
import { EntryLink } from './AiMapPanel'

/** 0 stands for everything before the first year the map draws */
const yearGroup = (n: AiMapNode) => {
  const year = Number(n.date.slice(0, 4))
  return year < 2023 ? 0 : year
}

/** Every entry as plain HTML: the page stays readable without JavaScript. No ids, so a #hash never scrolls here. */
export default function AiMapList({
  lanes,
  nodes,
  posts,
  updated,
  onOpen,
}: {
  lanes: AiMapLane[]
  nodes: AiMapNode[]
  posts: Record<string, PostRef>
  updated: string
  onOpen(id: string, keyboard: boolean): void
}) {
  const { lang } = useLanguage()
  const { aiMap } = useUI()
  const years = [...new Set(nodes.map(yearGroup))]
  return (
    <section className="rh-wrap aim-all" aria-labelledby="aim-all-title">
      <div className="aim-sech">
        <h2 id="aim-all-title">{aiMap.listTitle}</h2>
        <p>
          {aiMap.listIntro} <span className="aim-jsonly">{aiMap.listOpen}</span>
        </p>
      </div>
      {years.map((year) => (
        <div key={year} className="aim-yr">
          <h3>{year || aiMap.roots}</h3>
          <ul>
            {nodes
              .filter((n) => yearGroup(n) === year)
              .map((n) => {
                const lane = lanes.find((l) => l.id === n.lane)
                return (
                  <li key={n.id} style={{ '--c': lane?.color } as React.CSSProperties}>
                    <i aria-hidden="true" />
                    <EntryLink id={n.id} onOpen={onOpen} className="aim-name">
                      {n.name}
                    </EntryLink>
                    <small>
                      {n.date.replaceAll('-', '.')} · {lane?.name[lang]}
                    </small>
                    <p>{n.what[lang]}</p>
                    <details>
                      <summary>
                        {aiMap.more}
                        <span className="aim-vh"> {n.name}</span>
                      </summary>
                      <p>{n.why[lang]}</p>
                      {n.posts.map((slug) => (
                        <PostLink key={slug} slug={slug}>
                          {posts[slug].title[lang]}
                        </PostLink>
                      ))}
                      {n.sources.map((s) => (
                        <a key={s.url} href={s.url}>
                          {s.title}
                        </a>
                      ))}
                    </details>
                  </li>
                )
              })}
          </ul>
        </div>
      ))}
      <p className="aim-foot">
        {fill(aiMap.updated, { date: updated })}. {aiMap.editorial}
      </p>
    </section>
  )
}
