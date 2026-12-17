import { allBlogs } from '.contentlayer/generated'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import KBNoteView from '@/components/kb/KBNoteView'
import { postBySlug } from '@/lib/posts'
import { buildKBNoteMetadata } from '@/lib/kbNoteMeta'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata(props: Props): Promise<Metadata | undefined> {
  const { slug } = await props.params
  const post = postBySlug(decodeURI(slug))
  return post && buildKBNoteMetadata(post, 'en')
}

export const generateStaticParams = async () => {
  return allBlogs.map((p) => ({ slug: p.slug }))
}

export default async function Page(props: Props) {
  const { slug } = await props.params
  const post = postBySlug(decodeURI(slug))
  if (!post) return notFound()
  return <KBNoteView post={post} lang="en" />
}
