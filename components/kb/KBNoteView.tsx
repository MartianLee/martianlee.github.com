import type { Blog } from '.contentlayer/generated'
import { components } from '@/components/MDXComponents'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import { coreContent } from 'pliny/utils/contentlayer'
import KBShell from '@/components/kb/KBShell'
import KBSidebar from '@/components/kb/KBSidebar'
import KBContextPanel from '@/components/kb/KBContextPanel'
import KBLinkStackPreview from '@/components/kb/KBLinkStackPreview'
import kbData from 'app/kb-data.json'
import Link from '@/components/Link'
import MermaidRenderer from '@/components/MermaidRenderer'
import type { KBData } from '@/components/kb/types'
import { canonicalBlogs, postBySlug } from '@/lib/posts'
import { formatPostDate } from '@/lib/post-date'
import { fill, ui } from '@/lib/ui-strings'
import type { Lang } from '@/lib/ui-strings'

const data = kbData as KBData

/** One KB note in the three-panel shell, shared by /kb/<slug> and /ko/kb/<slug>. */
export default function KBNoteView({ post, lang }: { post: Blog; lang: Lang }) {
  const slug = post.slug
  const mainContent = coreContent(post)
  const noteInfo = data.postIndex.find((p) => p.slug === slug)
  const minutes = Math.ceil((post.readingTime as { minutes?: number } | undefined)?.minutes ?? 0)
  const readingTime = minutes > 0 ? fill(ui[lang].list.readGauge, { n: minutes }) : null

  // Prev/next within same topic
  const topicNotes = canonicalBlogs().filter(
    (p) => data.postIndex.find((n) => n.slug === p.slug)?.topic === noteInfo?.topic
  )
  const currentIdx = topicNotes.findIndex((p) => p.slug === slug)
  const inLang = (note?: Blog) => note && (postBySlug(note.slug, lang) ?? note)
  const prev = inLang(topicNotes[currentIdx + 1])
  const next = inLang(topicNotes[currentIdx - 1])

  return (
    <div className="kb-breakout">
      <KBShell
        sidebar={<KBSidebar activeSlug={slug} />}
        breadcrumb={
          <>
            <span>{noteInfo?.topic || 'uncategorized'}</span>
            <span>/</span>
            <span className="max-w-[200px] truncate" style={{ color: 'var(--kb-text-strong)' }}>
              {mainContent.title}
            </span>
          </>
        }
        main={
          <article className="mx-auto max-w-none px-4 py-4 sm:px-10 sm:py-8 lg:px-16">
            {/* Note Header */}
            <header className="mb-8">
              <h1
                className="mb-3 text-3xl leading-tight font-normal tracking-tight sm:text-4xl"
                style={{
                  color: 'var(--kb-text-strong)',
                  fontFamily: 'var(--font-family-serif)',
                }}
              >
                {mainContent.title}
              </h1>
              <div
                className="flex flex-wrap items-center gap-3 font-mono text-xs"
                style={{ color: 'var(--kb-text-muted)' }}
              >
                <time dateTime={mainContent.date}>{formatPostDate(mainContent.date, lang)}</time>
                {readingTime && (
                  <>
                    <span>&middot;</span>
                    <span>{readingTime}</span>
                  </>
                )}
                {noteInfo && (
                  <>
                    <span>&middot;</span>
                    <span style={{ color: 'var(--kb-accent)' }}>{noteInfo.topic}</span>
                  </>
                )}
              </div>
            </header>

            {/* Note Content */}
            <div className="prose dark:prose-invert max-w-none break-words">
              <KBLinkStackPreview currentSlug={slug} lang={lang}>
                <MDXLayoutRenderer code={post.body.code} components={components} toc={post.toc} />
              </KBLinkStackPreview>
              <MermaidRenderer />
            </div>

            {/* Prev/Next in topic */}
            {(prev || next) && (
              <nav
                className="mt-12 flex justify-between gap-4 border-t pt-6 font-mono text-xs"
                style={{ borderColor: 'var(--kb-border)', color: 'var(--kb-text-muted)' }}
              >
                {prev ? (
                  <Link
                    href={`/kb/${prev.slug}`}
                    className="min-w-0 truncate hover:text-[var(--kb-accent)]"
                  >
                    &larr; {prev.title}
                  </Link>
                ) : (
                  <span />
                )}
                {next ? (
                  <Link
                    href={`/kb/${next.slug}`}
                    className="min-w-0 truncate text-right hover:text-[var(--kb-accent)]"
                  >
                    {next.title} &rarr;
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            )}
          </article>
        }
        context={
          <KBContextPanel
            slug={slug}
            lang={lang}
            toc={post.toc as unknown as { value: string; url: string; depth: number }[]}
          />
        }
        statusBar={
          <div className="flex w-full items-center gap-4">
            <span style={{ color: 'var(--kb-accent)' }}>&#9679; KB</span>
            <span>{noteInfo?.topic || 'uncategorized'}</span>
            <span>&middot;</span>
            <span className="max-w-[150px] truncate">{slug}</span>
            {readingTime && <span className="ml-auto">{readingTime}</span>}
          </div>
        }
      />
    </div>
  )
}
