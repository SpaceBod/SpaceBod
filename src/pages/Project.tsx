import { Link, useParams } from 'react-router'
import { getProject } from '../content/projects'
import { NotFound } from './NotFound'

export function ProjectPage() {
  const { slug = '' } = useParams()
  const p = getProject(slug)
  if (!p) return <NotFound />
  return (
    <article className="px-6 md:px-10 pt-12 md:pt-16">
      <title>{`${p.title} · Gian-Luca Fenocchi`}</title>
      <Link to="/work" className="link text-muted text-[0.95rem]">
        Work
      </Link>
      <header className="mt-10 max-w-4xl">
        <h1 className="text-[clamp(2.2rem,4.6vw,3.8rem)] font-[470] leading-[1] tracking-[-0.035em] [font-stretch:112%]">{p.title}</h1>
        {p.summary && <p className="mt-5 max-w-[38rem] text-[1.1rem] text-muted leading-relaxed">{p.summary}</p>}
        <div className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2">
          {p.year && <span className="measure">{p.year}</span>}
          {p.tags.length > 0 && <span className="measure">{p.tags.join(' · ')}</span>}
          {p.links.map((l) => (
            <a key={l.href} href={l.href} className="link text-chalk" target="_blank" rel="noreferrer">
              {l.label}
            </a>
          ))}
        </div>
      </header>
      {p.cover && <img src={p.cover} alt="" className="mt-12 w-full max-w-5xl bg-raised" />}
      <div className="prose-body mt-12" dangerouslySetInnerHTML={{ __html: p.html }} />
    </article>
  )
}
