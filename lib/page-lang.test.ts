import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pageLang } from './page-lang.ts'

test('an article page keeps its own language whatever the preference', () => {
  assert.equal(pageLang('/ko/posts/2026-09-01-x', 'en'), 'ko')
  assert.equal(pageLang('/ko/kb/2026-09-01-x', 'en'), 'ko')
  assert.equal(pageLang('/posts/2026-09-01-x', 'ko'), 'en')
  assert.equal(pageLang('/kb/2026-09-01-x', 'ko'), 'en')
})

test('listings and the rest follow the preference', () => {
  for (const p of ['/', '/posts', '/posts/page/2', '/kb', '/kb/graph', '/tags/korean', '/about']) {
    assert.equal(pageLang(p, 'ko'), 'ko', p)
    assert.equal(pageLang(p, 'en'), 'en', p)
  }
})
