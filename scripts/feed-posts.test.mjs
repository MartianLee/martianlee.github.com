import { test } from 'node:test'
import assert from 'node:assert/strict'
import { feedPosts, postUrl } from './feed-posts.mjs'

const post = (slug, language, date, over = {}) => ({ slug, language, date, ...over })
const blogs = [
  post('a', 'ko', '2025-01-01'),
  post('a', 'en', '2025-01-01'),
  post('b', 'en', '2026-01-01'),
  post('b', 'ko', '2026-01-01'),
  post('only-ko', 'ko', '2024-01-01'),
  post('draft', 'ko', '2026-02-01', { draft: true }),
]
const names = (list) => list.map((p) => `${p.slug}:${p.language}`)

test('the English feed has one item per slug, newest first, and no drafts', () => {
  assert.deepEqual(names(feedPosts(blogs, 'en')), ['b:en', 'a:en', 'only-ko:ko'])
})

test('the Korean feed has only Korean versions', () => {
  assert.deepEqual(names(feedPosts(blogs, 'ko')), ['b:ko', 'a:ko', 'only-ko:ko'])
})

test('each language links to its own page', () => {
  assert.equal(postUrl('https://x.dev', blogs[0], 'en'), 'https://x.dev/posts/a')
  assert.equal(postUrl('https://x.dev', blogs[0], 'ko'), 'https://x.dev/ko/posts/a')
})
