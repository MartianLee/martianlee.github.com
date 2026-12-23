'use client'

import { useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { KBarProvider } from 'kbar'
import type { Action } from 'kbar'
import { KBarModal } from 'pliny/search/KBarModal'
import siteMetadata from '@/data/siteMetadata'
import { useLanguage } from './LanguageProvider'
import { pageLang } from '@/lib/page-lang'
import { formatPostDate } from '@/lib/post-date'
import { ui } from '@/lib/ui-strings'

/** One entry of public/search.json, written by scripts/search-index.mjs. */
interface SearchEntry {
  slug: string
  date: string
  title: string
  summary: string
  titleKo?: string
  summaryKo?: string
  tags: string[]
}

const indexPath =
  siteMetadata.search?.provider === 'kbar'
    ? siteMetadata.search.kbarConfig.searchDocumentsPath
    : false

/**
 * pliny's own provider maps each document to one fixed title, so Korean readers could neither search nor read results
 * in Korean. This one shows the page's language and matches both.
 */
export default function SiteSearchProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { lang: preferred } = useLanguage()
  const lang = pageLang(usePathname() ?? '/', preferred)
  const [entries, setEntries] = useState<SearchEntry[] | null>(null)

  useEffect(() => {
    if (!indexPath) return
    let cancelled = false
    fetch(`/${indexPath}`)
      .then((res) => {
        if (!res.ok) throw new Error(`${res.status} for ${indexPath}`)
        return res.json()
      })
      .then((json: SearchEntry[]) => !cancelled && setEntries(json))
      .catch((error) => {
        console.error('Search index failed to load', error)
        if (!cancelled) setEntries([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  const actions = useMemo<Action[]>(
    () =>
      (entries ?? []).map((e) => {
        const korean = lang === 'ko' && e.titleKo
        return {
          id: e.slug,
          name: korean ? e.titleKo! : e.title,
          // kbar splits this on commas and matches each part
          keywords: [e.title, e.titleKo, e.summary, e.summaryKo, ...e.tags]
            .filter(Boolean)
            .join(','),
          section: ui[lang].nav.writing,
          subtitle: formatPostDate(e.date, lang),
          perform: () => router.push(`${korean ? '/ko' : ''}/posts/${e.slug}`),
        }
      }),
    [entries, lang, router]
  )

  return (
    <KBarProvider>
      <KBarModal actions={actions} isLoading={entries === null} />
      {children}
    </KBarProvider>
  )
}
