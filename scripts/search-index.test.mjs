import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildSearchIndex } from './search-index.mjs'

const doc = (over) => ({
  type: 'Blog',
  language: 'ko',
  tags: [],
  summary: '',
  date: '2026-01-01T00:00:00.000Z',
  ...over,
})

test('a bilingual pair becomes one entry with both titles', () => {
  const index = buildSearchIndex([
    doc({ slug: 'a', title: '레일즈는 느린가요', summary: '측정' }),
    doc({
      slug: 'a',
      title: 'Is Rails slow',
      summary: 'Measured',
      language: 'en',
      tags: ['rails'],
    }),
  ])
  assert.deepEqual(index, [
    {
      slug: 'a',
      date: '2026-01-01T00:00:00.000Z',
      title: 'Is Rails slow',
      summary: 'Measured',
      titleKo: '레일즈는 느린가요',
      summaryKo: '측정',
      tags: ['rails'],
    },
  ])
})

test('drafts and author pages are left out', () => {
  const index = buildSearchIndex([
    doc({ slug: 'd', title: 'Draft', draft: true }),
    doc({ slug: 'default', title: undefined, type: 'Authors' }),
    doc({ slug: 'b', title: 'B' }),
  ])
  assert.deepEqual(
    index.map((e) => e.slug),
    ['b']
  )
})

test('newest first', () => {
  const index = buildSearchIndex([
    doc({ slug: 'old', title: 'Old', date: '2019-01-01T00:00:00.000Z' }),
    doc({ slug: 'new', title: 'New', date: '2026-01-01T00:00:00.000Z' }),
  ])
  assert.deepEqual(
    index.map((e) => e.slug),
    ['new', 'old']
  )
})
