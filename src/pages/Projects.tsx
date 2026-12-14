import { projects } from '../content/projects'
import { PageHeader } from '../components/PageHeader'
import { ProjectList } from '../components/ProjectList'

export function Projects() {
  return (
    <>
      <title>Projects · Gian-Luca Fenocchi</title>
      <PageHeader title="Projects">Robots, boards, firmware and the software around them.</PageHeader>
      <div className="px-6 md:px-10 mt-16 md:mt-20 max-w-5xl">
        <ProjectList items={projects} />
      </div>
    </>
  )
}
