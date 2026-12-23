export type PageLang = 'en' | 'ko'

/**
 * The language a page is actually shown in. Article pages have one of their own, set by the URL; everywhere else the
 * interface follows the reader's saved preference.
 */
export function pageLang(pathname: string, preferred: PageLang): PageLang {
  if (/^\/(ko|praisecat)(\/|$)/.test(pathname)) return 'ko'
  if (/^\/posts\/(?!page(\/|$))./.test(pathname)) return 'en'
  if (/^\/kb\/(?!graph(\/|$))./.test(pathname)) return 'en'
  return preferred
}
