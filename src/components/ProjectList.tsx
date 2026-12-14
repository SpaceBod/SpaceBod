import { Link } from 'react-router'
import type { Project } from '../content/projects'
import { site } from '../site'

export function ProjectList({ items }: { items: Project[] }) {
  if (!items.length) {
    return (
      <div className="max-w-[34rem]">
        <p className="text-muted">
          Write-ups are on the way. Until then, the code lives on{' '}
          <a className="link text-chalk" href={site.links[0].href} target="_blank" rel="noreferrer">
            GitHub
          </a>
          .
        </p>
        {import.meta.env.DEV && (
          <p className="measure mt-4">dev: add a markdown file to src/content/projects/ (see SITE.md)</p>
        )}
      </div>
    )
  }
  return (
    <ul>
      {items.map((p) => (
        <li key={p.slug} className="border-t border-rule first:border-t-0">
          <Link
            to={`/projects/${p.slug}`}
            className="group grid grid-cols-[3.5rem_minmax(0,1fr)] md:grid-cols-[4.5rem_minmax(0,1fr)_auto] gap-x-6 gap-y-1 py-5 group-first:pt-0"
          >
            <span className="measure pt-[0.2rem]">{p.year}</span>
            <span>
              <span className="text-chalk underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-200 group-hover:decoration-sanguine">
                {p.title}
              </span>
              {p.draft && <span className="measure ml-3 text-sanguine">draft</span>}
              {p.summary && <span className="mt-1 block text-muted">{p.summary}</span>}
            </span>
            {p.tags.length > 0 && (
              <span className="measure col-start-2 md:col-start-auto md:text-right pt-[0.2rem]">{p.tags.join(' · ')}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}
