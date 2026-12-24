'use client'

import { useState } from 'react'
import Link from './Link'
import headerNavLinks from '@/data/headerNavLinks'
import LanguageToggle from './LanguageToggle'
import siteMetadata from '@/data/siteMetadata'
import { useUI } from './useUI'
import type { UIStrings } from '@/lib/ui-strings'

const navLabel = (ui: UIStrings, href: string, fallback: string): string => {
  if (href === '/projects') return ui.nav.projects
  if (href === '/posts') return ui.nav.writing
  if (href === '/ai-map') return ui.nav.aiMap
  if (href === '/kb') return ui.nav.notes
  if (href === '/about') return ui.nav.about
  return fallback
}

const MobileNav = () => {
  const [navShow, setNavShow] = useState(false)
  const ui = useUI()

  const onToggleNav = () => {
    setNavShow((status) => {
      if (status) {
        document.body.style.overflow = 'auto'
      } else {
        // Prevent scrolling
        document.body.style.overflow = 'hidden'
      }
      return !status
    })
  }

  return (
    <>
      <button aria-label="Toggle Menu" onClick={onToggleNav} className="sm:hidden">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="text-ink h-8 w-8"
        >
          <path
            fillRule="evenodd"
            d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      <div
        // closed, the overlay is only off screen: inert keeps its links out of the tab order and the reading order
        inert={!navShow}
        className={`bg-paper fixed top-0 left-0 z-10 h-full w-full transform opacity-95 duration-300 ease-in-out dark:opacity-[0.98] ${
          navShow ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex justify-end">
          <button className="mt-11 mr-8 h-8 w-8" aria-label="Toggle Menu" onClick={onToggleNav}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="text-ink"
            >
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
        <nav className="fixed mt-8 h-full">
          {headerNavLinks.map((link) => (
            <div key={link.title} className="px-12 py-4">
              <Link
                href={link.href}
                prefetch={link.prefetch}
                className="text-ink hover:text-accent font-mono text-lg"
                onClick={onToggleNav}
              >
                {navLabel(ui, link.href, link.title)}
              </Link>
            </div>
          ))}
          <div className="px-12 py-4">
            <a href={siteMetadata.linkedin} className="text-accent font-mono text-lg">
              {ui.cv}
            </a>
          </div>
          <div className="px-12 py-4">
            <LanguageToggle />
          </div>
        </nav>
      </div>
    </>
  )
}

export default MobileNav
