import siteMetadata from '@/data/siteMetadata'

/**
 * Giscus needs its four ids, which come from NEXT_PUBLIC_GISCUS_* at build time. Without them the widget renders an
 * empty box, so the comment section and its buttons stay hidden until they are set.
 */
export const commentsEnabled = (() => {
  const comments = siteMetadata.comments
  if (!comments?.provider) return false
  if (comments.provider !== 'giscus') return true
  const { repo, repositoryId, category, categoryId } = comments.giscusConfig
  return Boolean(repo && repositoryId && category && categoryId)
})()
