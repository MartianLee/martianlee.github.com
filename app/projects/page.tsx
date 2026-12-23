import ProjectsView from '@/components/projects/ProjectsView'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'Projects',
  description:
    'Side projects by MartianLee: a native macOS markdown editor, web services, developer tools and small games.',
})

export default function Projects() {
  return <ProjectsView />
}
