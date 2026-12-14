import { projects } from '../content/projects'
import { PageHeader } from '../components/PageHeader'
import { ProjectList } from '../components/ProjectList'

export function Work() {
  return (
    <>
      <title>Work · Gian-Luca Fenocchi</title>
      <PageHeader title="Work">Robots, boards, firmware and the software around them.</PageHeader>
      <div className="px-6 md:px-10 mt-16 md:mt-20 max-w-5xl">
        <ProjectList items={projects} />
      </div>
    </>
  )
}
