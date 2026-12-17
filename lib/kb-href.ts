type Lang = 'en' | 'ko'

const NOTE_PATH = /^(\/ko)?\/kb\/([^/]+)\/?$/

/** The note a KB path shows and its language, or null for the index, the graph and the previews. */
export function kbNoteFromPath(pathname: string): { slug: string; lang: Lang } | null {
  const m = NOTE_PATH.exec(pathname)
  if (!m || m[2] === 'graph' || m[2] === 'preview') return null
  return { slug: m[2], lang: m[1] ? 'ko' : 'en' }
}

/**
 * Posts (`/posts`, `/ko/posts`) and the knowledge base (`/kb`, `/ko/kb`) render the same MDX, whose in-content cross-links are
 * authored as `/kb/<slug>`. Slugs are shared, so keeping the reader in their current section and language is a prefix swap.
 * The KB index and graph have no language of their own: there the saved reading language decides.
 */
export function resolveInternalHref(href: string, pathname: string | null, lang: Lang): string {
  if (!pathname || !kbNoteFromPath(href.split(/[?#]/)[0])) return href
  if (!href.startsWith('/kb/')) return href
  const rest = href.slice('/kb/'.length)
  if (pathname.startsWith('/ko/posts/')) return `/ko/posts/${rest}`
  if (pathname.startsWith('/posts/')) return `/posts/${rest}`
  if (pathname.startsWith('/ko/kb/')) return `/ko/kb/${rest}`
  if (lang === 'ko' && (pathname === '/kb' || pathname === '/kb/graph')) return `/ko/kb/${rest}`
  return href
}
