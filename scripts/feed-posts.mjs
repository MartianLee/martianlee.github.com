/** `ko` posts live under /ko/posts, everything else at the canonical /posts. */
export const postUrl = (siteUrl, post, lang) =>
  `${siteUrl}${lang === 'ko' ? '/ko' : ''}/posts/${post.slug}`

/** Published posts for one feed, newest first, one per slug: English preferred for `en`, Korean only for `ko`. */
export function feedPosts(allBlogs, lang) {
  const bySlug = new Map()
  for (const post of allBlogs) {
    if (post.draft) continue
    if (lang === 'ko' && post.language !== 'ko') continue
    if (!bySlug.has(post.slug) || post.language === 'en') bySlug.set(post.slug, post)
  }
  return [...bySlug.values()].sort((a, b) => new Date(b.date) - new Date(a.date))
}
