import { writeFileSync, mkdirSync, existsSync } from 'fs'
import path from 'path'
import { slug } from 'github-slugger'
import { escape } from 'pliny/utils/htmlEscaper.js'
import siteMetadata from '../data/siteMetadata.ts'
import tagData from '../app/tag-data.json' with { type: 'json' }
import { allBlogs } from '../.contentlayer/generated/index.mjs'
import { feedPosts, postUrl } from './feed-posts.mjs'

const generateRssItem = (config, post, lang) => `
  <item>
    <guid>${postUrl(config.siteUrl, post, lang)}</guid>
    <title>${escape(post.title)}</title>
    <link>${postUrl(config.siteUrl, post, lang)}</link>
    ${post.summary && `<description>${escape(post.summary)}</description>`}
    <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    <author>${config.email} (${config.author})</author>
    ${post.tags && post.tags.map((t) => `<category>${t}</category>`).join('')}
  </item>
`

const generateRss = (config, posts, page, lang) => `
  <rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
      <title>${escape(config.title)}</title>
      <link>${config.siteUrl}/posts</link>
      <description>${escape(config.description)}</description>
      <language>${lang}</language>
      <managingEditor>${config.email} (${config.author})</managingEditor>
      <webMaster>${config.email} (${config.author})</webMaster>
      <lastBuildDate>${new Date(posts[0].date).toUTCString()}</lastBuildDate>
      <atom:link href="${config.siteUrl}/${page}" rel="self" type="application/rss+xml"/>
      ${posts.map((post) => generateRssItem(config, post, lang)).join('')}
    </channel>
  </rss>
`

// postbuild runs after `next build` has already copied public/ into out/, so a feed
// written only to public/ never reaches the static export. Write to both.
const OUTPUT_DIRS = ['public', 'out']

function writeFeed(relPath, content) {
  for (const dir of OUTPUT_DIRS) {
    if (dir === 'out' && !existsSync('out')) continue
    const filePath = path.join(dir, relPath)
    mkdirSync(path.dirname(filePath), { recursive: true })
    writeFileSync(filePath, content)
  }
}

function generateFeed(page, posts, lang) {
  if (posts.length > 0) writeFeed(page, generateRss(siteMetadata, posts, page, lang))
}

const rss = () => {
  // one feed per language: a single feed with both listed every post twice under the same guid
  for (const lang of ['en', 'ko']) {
    const page = lang === 'ko' ? 'ko/feed.xml' : 'feed.xml'
    const posts = feedPosts(allBlogs, lang).filter((post) => post.kind !== 'note')
    generateFeed(page, posts, lang)
  }
  // tag feeds mirror the tag pages, which list study notes too
  const canonical = feedPosts(allBlogs, 'en')
  for (const tag of Object.keys(tagData)) {
    const posts = canonical.filter((post) => post.tags.map((t) => slug(t)).includes(tag))
    generateFeed(`tags/${tag}/feed.xml`, posts, 'en')
  }
  console.log('RSS feed generated...')
}
export default rss
