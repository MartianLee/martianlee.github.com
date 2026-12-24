import { test } from 'node:test'
import assert from 'node:assert/strict'
import projectsData, { ORB_KEYS } from './projectsData.ts'

test('every project has short EN/KO one-liners and a known orb', () => {
  assert.equal(projectsData.length, 12)
  const orbs = new Set<string>()
  for (const p of projectsData) {
    assert.ok(
      p.summary.length > 0 && p.summary.length <= 100,
      `${p.slug}: summary length ${p.summary.length}`
    )
    assert.ok(
      p.summaryKo.length > 0 && p.summaryKo.length <= 80,
      `${p.slug}: summaryKo length ${p.summaryKo.length}`
    )
    assert.ok(p.summaryKo.endsWith('니다.'), `${p.slug}: summaryKo must be formal speech`)
    assert.ok((ORB_KEYS as readonly string[]).includes(p.orb), `${p.slug}: unknown orb ${p.orb}`)
    orbs.add(p.orb)
  }
  assert.equal(orbs.size, 12, 'each project has its own orb')
})

test('highlights lead the list, with a screenshot and up to three facts in EN and KO', () => {
  const highlights = projectsData.filter((p) => p.highlight)
  assert.ok(highlights.length >= 1 && highlights.length <= 4)
  assert.deepEqual(projectsData.slice(0, highlights.length), highlights)
  for (const p of highlights) {
    assert.ok(p.imgSrc, `${p.slug}: a highlight needs a screenshot`)
    const { points, pointsKo } = p.highlight!
    assert.ok(points.length >= 1 && points.length <= 3, `${p.slug}: ${points.length} points`)
    assert.equal(points.length, pointsKo.length, `${p.slug}: EN and KO points differ in number`)
  }
})
