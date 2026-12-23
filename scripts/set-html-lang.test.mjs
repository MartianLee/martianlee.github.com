import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { setHtmlLang } from './set-html-lang.mjs'

test('only Korean pages are switched to lang="ko"', () => {
  const out = mkdtempSync(path.join(tmpdir(), 'html-lang-'))
  try {
    const page = '<!DOCTYPE html><html lang="en" class="x"><body><p lang="en">hi</p></body></html>'
    mkdirSync(path.join(out, 'ko/posts'), { recursive: true })
    mkdirSync(path.join(out, 'posts'))
    writeFileSync(path.join(out, 'ko/posts/a.html'), page)
    writeFileSync(path.join(out, 'posts/a.html'), page)
    writeFileSync(path.join(out, 'praisecat.html'), page)
    writeFileSync(path.join(out, 'ko/broken.html'), '<html><body></body></html>')

    const { changed, missed } = setHtmlLang(out)

    assert.equal(changed, 2)
    assert.deepEqual(missed, [path.join(out, 'ko/broken.html')])
    assert.equal(
      readFileSync(path.join(out, 'ko/posts/a.html'), 'utf8'),
      page.replace('<html lang="en"', '<html lang="ko"')
    )
    assert.equal(readFileSync(path.join(out, 'posts/a.html'), 'utf8'), page)
  } finally {
    rmSync(out, { recursive: true, force: true })
  }
})
