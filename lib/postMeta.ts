import { coreContent } from 'pliny/utils/contentlayer'
import { allAuthors } from '.contentlayer/generated'
import type { Authors, Blog } from '.contentlayer/generated'
import siteMetadata from '@/data/siteMetadata'
import { Metadata } from 'next'
import { hasBothLanguages } from './posts'

export function buildPostMetadata(post: Blog): Metadata {
  const slug = post.slug
  const both = hasBothLanguages(slug)
  const base = siteMetadata.siteUrl.replace(/\/+$/, '')
  const prefix = post.language === 'ko' && both ? '/ko' : ''
  const authorList = post.authors || ['default']
  const authors = authorList
    .map((a) => coreContent(allAuthors.find((p) => p.slug === a) as Authors)?.name)
    .filter(Boolean) as string[]
  const publishedAt = new Date(post.date).toISOString()
  const modifiedAt = new Date(post.lastmod || post.date).toISOString()
  let imageList = [siteMetadata.socialBanner]
  if (post.images) imageList = typeof post.images === 'string' ? [post.images] : post.images
  const ogImages = imageList.map((img) => ({
    url: img.includes('http') ? img : base + img,
  }))
  return {
    title: post.title,
    description: post.summary,
    keywords: post.tags,
    // this replaces the root layout's alternates as a whole, so the canonical and the feed are repeated here
    alternates: {
      canonical: post.canonicalUrl || `${base}${prefix}/posts/${slug}`,
      types: { 'application/rss+xml': `${base}${prefix}/feed.xml` },
      ...(both && {
        languages: {
          en: `${base}/posts/${slug}`,
          ko: `${base}/ko/posts/${slug}`,
          'x-default': `${base}/posts/${slug}`,
        },
      }),
    },
    openGraph: {
      title: post.title,
      description: post.summary,
      siteName: siteMetadata.title,
      locale: post.language === 'en' ? 'en_US' : 'ko_KR',
      type: 'article',
      publishedTime: publishedAt,
      modifiedTime: modifiedAt,
      url: './',
      images: ogImages,
      authors: authors.length ? authors : [siteMetadata.author],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.summary,
      images: imageList,
    },
  }
}
