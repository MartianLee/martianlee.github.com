'use client'

import { Fragment, useRef } from 'react'
import Link from '@/components/Link'
import ProjectHighlight from '@/components/projects/ProjectHighlight'
import projectsData from '@/data/projectsData'
import { useUI } from '@/components/useUI'
import { useSettleOnView } from '@/components/hooks/useSettleOnView'

export default function ProjectsSection() {
  const ui = useUI()
  const titleRef = useRef<HTMLHeadingElement>(null)
  useSettleOnView(titleRef)
  const highlights = projectsData.filter((p) => p.highlight)
  const others = projectsData.filter((p) => !p.highlight)
  const [before, after] = ui.projectsPage.alsoBuilt.split('{list}')
  return (
    <section className="rh-sec" id="projects" aria-labelledby="projects-h">
      <div className="rh-sec-head">
        <span className="rh-sec-no">01</span>
        <h2 id="projects-h" ref={titleRef}>
          {ui.home.projects}
        </h2>
        <Link className="rh-sec-link" href="/projects">
          {ui.sections.allProjects}
        </Link>
      </div>
      <div className="rh-hls rh-hls--pair">
        {highlights.map((p) => (
          <ProjectHighlight key={p.slug} p={p} compact />
        ))}
      </div>
      <p className="rh-also-line">
        {before}
        {others.map((p, i) => (
          <Fragment key={p.slug}>
            {i > 0 && ', '}
            <Link href={`/projects/${p.slug}`}>{p.title}</Link>
          </Fragment>
        ))}
        {after}
      </p>
    </section>
  )
}
