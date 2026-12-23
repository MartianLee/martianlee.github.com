'use client'

import Link from './Link'
import { useLanguage } from './LanguageProvider'

export default function PostLink({
  slug,
  className,
  children,
  lang: pageLang,
  'aria-label': ariaLabel,
}: {
  slug: string
  className?: string
  children: React.ReactNode
  /** Fixes the language of the target; without it the link follows the reader's saved preference. */
  lang?: 'en' | 'ko'
  'aria-label'?: string
}) {
  const { lang: preferred } = useLanguage()
  const lang = pageLang ?? preferred
  const href = lang === 'ko' ? `/ko/posts/${slug}` : `/posts/${slug}`
  return (
    <Link href={href} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  )
}
