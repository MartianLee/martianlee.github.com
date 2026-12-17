'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useLanguage } from './LanguageProvider'
import { kbNoteFromPath } from '@/lib/kb-href'

export default function LanguageToggle() {
  const { lang, setLang } = useLanguage()
  const pathname = usePathname()
  const router = useRouter()

  const onKoPost = pathname.startsWith('/ko/posts/')
  const onEnPost = pathname.startsWith('/posts/') && !pathname.startsWith('/posts/page/')
  const kbNote = kbNoteFromPath(pathname)
  // Highlight the language actually being shown: a post or KB note page reflects its
  // own language; elsewhere reflect the saved reading preference.
  const active: 'en' | 'ko' = kbNote ? kbNote.lang : onKoPost ? 'ko' : onEnPost ? 'en' : lang

  const choose = (l: 'en' | 'ko') => {
    setLang(l) // remember the reading preference (drives post links elsewhere)
    if (kbNote) {
      if (l !== kbNote.lang) router.push(`${l === 'ko' ? '/ko' : ''}/kb/${kbNote.slug}`)
    } else if (l === 'ko' && onEnPost) router.push('/ko' + pathname)
    else if (l === 'en' && onKoPost) router.push(pathname.replace(/^\/ko/, ''))
  }

  return (
    <div
      className="rh-lang font-mono text-xs"
      title="Reading language (switches the article on post and note pages)"
    >
      <button
        type="button"
        onClick={() => choose('en')}
        aria-pressed={active === 'en'}
        className={`cursor-pointer transition-colors ${active === 'en' ? 'text-ink font-bold' : 'text-muted hover:text-ink'}`}
      >
        EN
      </button>
      <span className="text-muted px-1 opacity-50">/</span>
      <button
        type="button"
        onClick={() => choose('ko')}
        aria-pressed={active === 'ko'}
        className={`cursor-pointer transition-colors ${active === 'ko' ? 'text-ink font-bold' : 'text-muted hover:text-ink'}`}
      >
        KO
      </button>
    </div>
  )
}
