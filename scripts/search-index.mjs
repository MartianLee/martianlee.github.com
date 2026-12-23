/**
 * Entries for the site search palette (public/search.json): one per post, carrying both languages so the
 * palette can show and match the reader's. English preferred for `title`; `titleKo` is set only when a Korean
 * version exists. Drafts are always left out: `contentlayer2 build` runs without NODE_ENV=production in CI, so an
 * environment check here would publish them.
 */
export function buildSearchIndex(allDocuments) {
  const bySlug = new Map()
  for (const doc of allDocuments) {
    if (doc.type !== 'Blog' || doc.draft) continue
    const pair = bySlug.get(doc.slug) ?? {}
    pair[doc.language] = doc
    bySlug.set(doc.slug, pair)
  }
  return [...bySlug.values()]
    .map(({ en, ko }) => {
      const main = en ?? ko
      return {
        slug: main.slug,
        date: main.date,
        title: main.title,
        summary: main.summary ?? '',
        ...(ko ? { titleKo: ko.title, summaryKo: ko.summary ?? '' } : {}),
        tags: main.tags ?? [],
      }
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date))
}
