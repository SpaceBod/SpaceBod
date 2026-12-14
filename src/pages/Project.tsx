import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { getProject, type Project } from '../content/projects'
import { NotFound } from './NotFound'

function useActiveHeading(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    if (!els.length) return
    const onScroll = () => {
      const line = window.innerHeight * 0.3
      let current = els[0].id
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [ids.join('|')])
  return active
}

function Facts({ p }: { p: Project }) {
  const rows: [string, ReactNode][] = []
  if (p.role) rows.push(['Role', p.role])
  if (p.where) rows.push(['Where', p.where])
  rows.push(['When', p.period ?? p.year])
  if (p.tags.length) rows.push(['Stack', p.tags.join(', ')])
  return (
    <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-y-3 border-t border-rule pt-5 text-[0.95rem]">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="measure pt-[0.2rem]">{k}</dt>
          <dd className="text-chalk">{v}</dd>
        </div>
      ))}
      {p.links.length > 0 && (
        <>
          <dt className="measure pt-[0.2rem]">Links</dt>
          <dd className="flex flex-col gap-1">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} className="link text-chalk" target="_blank" rel="noreferrer">
                {l.label}
              </a>
            ))}
          </dd>
        </>
      )}
    </dl>
  )
}

export function ProjectPage() {
  const { slug = '' } = useParams()
  const p = getProject(slug)
  const active = useActiveHeading(p?.headings.map((h) => h.id) ?? [])
  if (!p) return <NotFound />
  return (
    <article className="px-6 md:px-10 pt-12 md:pt-16">
      <title>{`${p.title} · Gian-Luca Fenocchi`}</title>
      <div className="grid gap-y-10 md:grid-cols-[minmax(10rem,1fr)_minmax(0,3fr)] md:gap-x-10">
        <aside className="md:sticky md:top-24 md:self-start">
          <Link to="/projects" className="link text-muted text-[0.95rem]">
            Projects
          </Link>
          {p.headings.length > 0 && (
            <nav className="mt-10 hidden md:block" aria-label="On this page">
              <p className="measure">On this page</p>
              <ul className="mt-4 space-y-2 text-[0.95rem]">
                {p.headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className={`transition-colors duration-200 hover:text-chalk ${active === h.id ? 'text-chalk' : 'text-faint'}`}
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>

        <div className="min-w-0">
          <header>
            <h1 className="text-[clamp(2.2rem,4.6vw,3.8rem)] font-[470] leading-[1] tracking-[-0.035em] [font-stretch:112%]">{p.title}</h1>
            {p.summary && <p className="mt-5 max-w-[42rem] text-[1.1rem] text-muted leading-relaxed">{p.summary}</p>}
          </header>
          <div className="mt-12 grid gap-y-12 xl:grid-cols-[minmax(0,44rem)_minmax(14rem,20rem)] xl:gap-x-16 2xl:gap-x-24">
            {p.cover && <img src={p.cover} alt="" className="w-full xl:col-start-1 xl:row-start-1" />}
            <div className="xl:col-start-2 xl:row-start-1 xl:row-span-2">
              <div className="xl:sticky xl:top-24">
                <Facts p={p} />
              </div>
            </div>
            <div className="prose-body min-w-0 xl:col-start-1 [&>h2]:scroll-mt-24" dangerouslySetInnerHTML={{ __html: p.html }} />
          </div>
        </div>
      </div>
    </article>
  )
}
