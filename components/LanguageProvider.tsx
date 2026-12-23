'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { pageLang } from '@/lib/page-lang'

type Lang = 'en' | 'ko'
const LanguageContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: 'en',
  setLang: () => {},
})

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en')
  useEffect(() => {
    const stored = localStorage.getItem('lang')
    if (stored === 'ko' || stored === 'en') setLangState(stored)
  }, [])
  // The exported HTML already carries the right lang (scripts/set-html-lang.mjs); this keeps it right after a client-side
  // navigation or a language switch.
  const pathname = usePathname() ?? '/'
  useEffect(() => {
    document.documentElement.lang = pageLang(pathname, lang)
  }, [pathname, lang])
  const setLang = (l: Lang) => {
    localStorage.setItem('lang', l)
    setLangState(l)
  }
  return <LanguageContext.Provider value={{ lang, setLang }}>{children}</LanguageContext.Provider>
}

export const useLanguage = () => useContext(LanguageContext)
