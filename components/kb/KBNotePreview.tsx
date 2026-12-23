import type { Blog } from '.contentlayer/generated'
import { components } from '@/components/MDXComponents'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import { formatPostDate } from '@/lib/post-date'

/** The bare note shown inside the link preview iframe, in either language. */
export default function KBNotePreview({ post }: { post: Blog }) {
  return (
    <article className="kb-theme min-h-full bg-[var(--kb-bg)] px-4 py-4 sm:px-6 sm:py-6">
      <header className="mb-5 border-b pb-3" style={{ borderColor: 'var(--kb-border)' }}>
        <h1
          className="text-2xl leading-tight font-normal tracking-tight"
          style={{ color: 'var(--kb-text-strong)', fontFamily: 'var(--font-family-serif)' }}
        >
          {post.title}
        </h1>
        <div className="mt-2 font-mono text-xs" style={{ color: 'var(--kb-text-muted)' }}>
          <time dateTime={post.date}>
            {formatPostDate(post.date, post.language === 'ko' ? 'ko' : 'en')}
          </time>
        </div>
      </header>

      <div className="prose dark:prose-invert max-w-none break-words">
        <MDXLayoutRenderer code={post.body.code} components={components} toc={post.toc} />
      </div>
    </article>
  )
}
