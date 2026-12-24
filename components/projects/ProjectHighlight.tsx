'use client'

import Image from '@/components/Image'
import Link from '@/components/Link'
import { useLocalized, useUI } from '@/components/useUI'
import type { Project } from '@/data/projectsData'

/**
 * One highlighted project, led by its screenshot. The home shows it short (`compact`: picture, name, one-liner);
 * /projects adds the kind, the facts from `highlight` and the links.
 */
export default function ProjectHighlight({
  p,
  compact = false,
}: {
  p: Project
  compact?: boolean
}) {
  const ui = useUI()
  const summary = useLocalized(p.summary, p.summaryKo)
  const kind = useLocalized(p.kind, p.kindKo)
  const points = useLocalized(p.highlight?.points, p.highlight?.pointsKo) ?? []
  const href = `/projects/${p.slug}`
  return (
    <article className="rh-hl">
      {p.imgSrc && (
        // the title next to it is the same link, so keyboards and screen readers meet it once
        <Link href={href} className="rh-hl-shot" tabIndex={-1} aria-hidden="true">
          <Image src={p.imgSrc} alt="" width={1600} height={900} loading="lazy" />
        </Link>
      )}
      <div>
        {!compact && <span className="rh-chip">{kind}</span>}
        <h3>
          <Link href={href}>{p.title}</Link>
        </h3>
        <p className="rh-hl-sum">{summary}</p>
        {!compact && (
          <>
            <ul className="rh-hl-points">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <div className="rh-actions">
              {p.demo && (
                <a
                  className="rh-btn rh-btn--accent"
                  href={p.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {ui.projectsPage.liveDemo}
                </a>
              )}
              {p.github && (
                <a
                  className={p.demo ? 'rh-btn' : 'rh-btn rh-btn--accent'}
                  href={p.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub ↗
                </a>
              )}
              <Link className="rh-btn" href={href}>
                {ui.projectsPage.details}
              </Link>
            </div>
          </>
        )}
      </div>
    </article>
  )
}
