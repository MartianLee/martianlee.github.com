// The root layout renders one <html lang> for the whole export ("en", the language every page is prerendered in).
// Pages whose content is Korean get theirs here, after the build: a crawler or a screen reader reads the file as it is.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const KOREAN_PAGES = ['praisecat.html']

function* htmlFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) yield* htmlFiles(p)
    else if (entry.name.endsWith('.html')) yield p
  }
}

/** Sets lang="ko" on every page under out/ko and on the Korean-only pages. Returns the files that had no lang to replace. */
export function setHtmlLang(outDir) {
  const koDir = path.join(outDir, 'ko')
  const files = [
    ...(existsSync(koDir) ? htmlFiles(koDir) : []),
    ...KOREAN_PAGES.map((f) => path.join(outDir, f)).filter((f) => existsSync(f)),
  ]
  const missed = []
  let changed = 0
  for (const file of files) {
    const html = readFileSync(file, 'utf8')
    const next = html.replace(/(<html\b[^>]*?\blang=")[^"]*(")/, '$1ko$2')
    if (!/<html\b[^>]*?\blang="ko"/.test(next)) missed.push(file)
    else if (next !== html) {
      writeFileSync(file, next)
      changed++
    }
  }
  return { changed, missed }
}
