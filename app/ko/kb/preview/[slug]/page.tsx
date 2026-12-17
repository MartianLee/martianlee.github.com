import { allBlogs } from '.contentlayer/generated'
import { notFound } from 'next/navigation'
import KBNotePreview from '@/components/kb/KBNotePreview'
import { postBySlug } from '@/lib/posts'

export const generateStaticParams = async () => {
  return allBlogs.filter((p) => p.language === 'ko').map((p) => ({ slug: p.slug }))
}

export default async function KBPreviewPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const post = postBySlug(decodeURI(slug), 'ko')
  if (!post) return notFound()
  return <KBNotePreview post={post} />
}
