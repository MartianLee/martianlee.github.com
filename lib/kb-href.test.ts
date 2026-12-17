import test from 'node:test'
import assert from 'node:assert/strict'
import { kbNoteFromPath, resolveInternalHref } from './kb-href.ts'

test('kbNoteFromPath reads the slug and language of a note page', () => {
  assert.deepEqual(kbNoteFromPath('/kb/a-note'), { slug: 'a-note', lang: 'en' })
  assert.deepEqual(kbNoteFromPath('/ko/kb/a-note'), { slug: 'a-note', lang: 'ko' })
})

test('kbNoteFromPath ignores KB pages that are not a note', () => {
  for (const p of ['/kb', '/kb/graph', '/kb/preview/a-note', '/ko/kb/preview/a-note', '/posts/a']) {
    assert.equal(kbNoteFromPath(p), null, p)
  }
})

test('a /kb/ link keeps the reader in the section and language of the page', () => {
  assert.equal(resolveInternalHref('/kb/b#x', '/ko/kb/a', 'en'), '/ko/kb/b#x')
  assert.equal(resolveInternalHref('/kb/b', '/kb/a', 'ko'), '/kb/b')
  assert.equal(resolveInternalHref('/kb/b', '/posts/a', 'ko'), '/posts/b')
  assert.equal(resolveInternalHref('/kb/b', '/ko/posts/a', 'en'), '/ko/posts/b')
})

test('the KB index and graph open notes in the saved reading language', () => {
  assert.equal(resolveInternalHref('/kb/b', '/kb', 'ko'), '/ko/kb/b')
  assert.equal(resolveInternalHref('/kb/b', '/kb/graph', 'ko'), '/ko/kb/b')
  assert.equal(resolveInternalHref('/kb/b', '/kb', 'en'), '/kb/b')
})

test('links to the graph and to other pages are left alone', () => {
  assert.equal(resolveInternalHref('/kb/graph', '/ko/kb/a', 'ko'), '/kb/graph')
  assert.equal(resolveInternalHref('/kb/graph', '/ko/posts/a', 'ko'), '/kb/graph')
  assert.equal(resolveInternalHref('/about', '/ko/kb/a', 'ko'), '/about')
  assert.equal(resolveInternalHref('/kb/b', null, 'ko'), '/kb/b')
})
