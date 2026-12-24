'use client'

import HorizonBand from '@/components/HorizonBand'
import Link from '@/components/Link'
import ProjectHighlight from '@/components/projects/ProjectHighlight'
import projectsData, { type Project } from '@/data/projectsData'
import { useLocalized, useUI } from '@/components/useUI'
import { fill } from '@/lib/ui-strings'

/** One line for a project that is not a highlight: name, one-liner, kind. */
function AlsoRow({ p }: { p: Project }) {
  const summary = useLocalized(p.summary, p.summaryKo)
  const kind = useLocalized(p.kind, p.kindKo)
  return (
    <li>
      <Link href={`/projects/${p.slug}`}>
        <b>{p.title}</b>
        <span>{summary}</span>
        <i>{kind}</i>
      </Link>
    </li>
  )
}

export default function ProjectsView() {
  const ui = useUI()
  const highlights = projectsData.filter((p) => p.highlight)
  const others = projectsData.filter((p) => !p.highlight)
  const games = projectsData.filter((p) => p.category === 'game').length

  return (
    <div className="rh-page">
      <HorizonBand
        title="Projects"
        titleKo="프로젝트"
        tele={
          <>
            <span>{ui.band.sideProjects}</span>
            <span className="rh-sep" aria-hidden="true">
              ·
            </span>
            <span>{fill(ui.band.projectCount, { n: projectsData.length })}</span>
            <span className="rh-sep" aria-hidden="true">
              ·
            </span>
            <span>{fill(ui.band.appsCount, { n: projectsData.length - games })}</span>
            <span className="rh-sep" aria-hidden="true">
              ·
            </span>
            <span>{fill(ui.band.gamesCount, { n: games })}</span>
          </>
        }
      />
      <div className="rh-wrap">
        <p className="rh-lede">{ui.projectsPage.intro}</p>
        <section className="rh-sec" aria-labelledby="g-highlights">
          <div className="rh-sec-head">
            <span className="rh-sec-no">01</span>
            <h2 id="g-highlights">{ui.projectsPage.highlights}</h2>
            <span className="rh-sec-count">
              {fill(ui.band.projectCount, { n: highlights.length })}
            </span>
          </div>
          <div className="rh-hls">
            {highlights.map((p) => (
              <ProjectHighlight key={p.slug} p={p} />
            ))}
          </div>
        </section>
        <section className="rh-sec" aria-labelledby="g-others">
          <div className="rh-sec-head">
            <span className="rh-sec-no">02</span>
            <h2 id="g-others">{ui.projectsPage.others}</h2>
            <span className="rh-sec-count">{fill(ui.band.projectCount, { n: others.length })}</span>
          </div>
          <ul className="rh-also">
            {others.map((p) => (
              <AlsoRow key={p.slug} p={p} />
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
