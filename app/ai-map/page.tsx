import { genPageMetadata } from 'app/seo'
import AiMapView from '@/components/ai-map/AiMapView'
import { AI_MAP_UPDATED, aiMapLanes, aiMapNodes } from '@/data/aiMap'
import { layoutMap } from '@/lib/ai-map/layout'
import type { PostRef } from '@/lib/ai-map/types'
import { visibleBlogs } from '@/lib/posts'
import '@/css/ai-map.css'

export const metadata = genPageMetadata({
  title: 'AI Map',
  description:
    'A map of how AI technologies and developer tools developed from 2023 to 2026: what each one came from, what it led to, and the sources.',
  // Not public yet: release 2 adds the menu entry and the sitemap entry and drops this.
  robots: { index: false, follow: true },
})

/** Titles of every post the map links to. A slug without a published post in both languages fails the build. */
function postRefs(slugs: string[]): Record<string, PostRef> {
  const blogs = visibleBlogs()
  const title = (slug: string, language: 'en' | 'ko') => {
    const post = blogs.find((p) => p.slug === slug && p.language === language)
    if (!post) throw new Error(`ai-map: no published ${language} post for slug "${slug}"`)
    return post.title
  }
  return Object.fromEntries(
    slugs.map((slug) => [slug, { slug, title: { en: title(slug, 'en'), ko: title(slug, 'ko') } }])
  )
}

export default function AiMapPage() {
  const nodes = [...aiMapNodes].sort((a, b) => a.date.localeCompare(b.date))
  return (
    <AiMapView
      lanes={aiMapLanes}
      nodes={nodes}
      layout={layoutMap(aiMapLanes, nodes)}
      posts={postRefs([...new Set(nodes.flatMap((n) => n.posts))])}
      updated={AI_MAP_UPDATED}
    />
  )
}
