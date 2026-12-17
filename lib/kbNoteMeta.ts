import type { Metadata } from 'next'
import type { Blog } from '.contentlayer/generated'
import siteMetadata from '@/data/siteMetadata'
import type { Lang } from './ui-strings'

/** KB notes stay out of search: the canonical page is the blog post in the same language. */
export function buildKBNoteMetadata(post: Blog, lang: Lang): Metadata {
  const prefix = lang === 'ko' ? '/ko' : ''
  const canonicalPostUrl = `${siteMetadata.siteUrl.replace(/\/+$/, '')}${prefix}/posts/${post.slug}`

  return {
    title: `${post.title} — KB`,
    description: post.summary,
    alternates: {
      canonical: canonicalPostUrl,
    },
    robots: {
      index: false,
      follow: true,
      googleBot: {
        index: false,
        follow: true,
      },
    },
    openGraph: {
      title: post.title,
      description: post.summary,
      siteName: siteMetadata.title,
      locale: lang === 'ko' ? 'ko_KR' : 'en_US',
      type: 'article',
      url: canonicalPostUrl,
    },
  }
}
