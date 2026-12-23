import { visibleBlogs } from '@/lib/posts'
import { redirect } from 'next/navigation'

export const generateStaticParams = async () => {
  return visibleBlogs().map((p) => ({
    slug: p.slug,
  }))
}

export default async function NotesRedirect(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params
  redirect(`/kb/${decodeURI(params.slug)}`)
}
