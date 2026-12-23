import 'katex/dist/katex.css'
import { allCoreContent } from 'pliny/utils/contentlayer'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { Blog } from '.contentlayer/generated'
import { canonicalBlogs, postBySlug, visibleBlogs } from '@/lib/posts'
import { buildPostMetadata } from '@/lib/postMeta'
import PostView from '@/components/PostView'

export async function generateMetadata(props: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata | undefined> {
  const { slug: slugArr } = await props.params
  const slug = decodeURI(slugArr.join('/'))
  const post = postBySlug(slug, 'ko')
  if (!post) return
  return buildPostMetadata(post)
}

export const generateStaticParams = async () => {
  return visibleBlogs()
    .filter((p) => p.language === 'ko')
    .map((p) => ({ slug: p.slug.split('/') }))
}

export default async function Page(props: { params: Promise<{ slug: string[] }> }) {
  const { slug: slugArr } = await props.params
  const slug = decodeURI(slugArr.join('/'))
  const post = postBySlug(slug, 'ko')
  if (!post) return notFound()
  // the Korean version of each neighbour, so the previous/next cards read in the page's language
  const list = allCoreContent(
    canonicalBlogs()
      .map((p) => postBySlug(p.slug, 'ko'))
      .filter((p): p is Blog => Boolean(p))
  )
  const i = list.findIndex((p) => p.slug === slug)
  return <PostView post={post} prev={list[i + 1]} next={list[i - 1]} />
}
