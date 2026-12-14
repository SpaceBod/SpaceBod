import { useMemo } from 'react'
import { Link } from 'react-router'
import { AsciiCanvas } from '../ascii/AsciiCanvas'
import { createCreation } from '../ascii/creation'
import { site } from '../site'
import { projects } from '../content/projects'
import { usePhotoLibrary } from '../content/photos'
import { Section } from '../components/Section'
import { ProjectList } from '../components/ProjectList'
import { Skills } from '../components/Skills'
import { SocialLinks } from '../components/SocialLinks'

const HERO_LABEL =
  'An ASCII drawing of a robot hand reaching for a human hand, after The Creation of Adam. The fingertips drift close and apart without touching, and come closer when the pointer is near.'

export function Home() {
  const scene = useMemo(() => createCreation(), [])
  const { albums } = usePhotoLibrary()
  const strip = albums.filter((a) => a.home).slice(0, 4)

  return (
    <>
      <title>{site.name}</title>

      <section className="relative h-[100svh] min-h-[600px] overflow-hidden">
        <AsciiCanvas
          scene={scene}
          className="absolute inset-0"
          label={HERO_LABEL}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-10 gap-y-8 px-6 md:px-10 pb-10 md:pb-14">
          <div>
            <h1 className="text-[clamp(2.6rem,6vw,5.4rem)] font-[470] leading-[0.94] tracking-[-0.04em] [font-stretch:116%]">
              Gian-Luca
              <br />
              Fenocchi
            </h1>
            <p className="mt-6 text-[1.15rem] text-chalk">{site.tagline}</p>
            <p className="mt-2 max-w-[29rem] text-muted leading-relaxed">{site.intro}</p>
          </div>
          <SocialLinks className="pointer-events-auto" />
        </div>
      </section>

      <Section title="Now">
        <ul className="grid grid-cols-[minmax(0,1fr)_auto] xl:grid-cols-[minmax(0,1.6fr)_max-content_minmax(0,1fr)_auto] gap-x-8 xl:gap-x-10">
          {site.timeline.map((t) => (
            <li
              key={t.what}
              className="col-span-full grid grid-cols-subgrid items-baseline gap-y-1 border-t border-rule py-4 first:border-t-0 first:pt-0"
            >
              <span className="text-chalk">{t.what}</span>
              <span className="max-xl:order-3 max-xl:col-span-full xl:contents">
                <span className="text-muted">{t.where}</span>
                {'about' in t && <span className="text-faint xl:hidden"> · </span>}
                <span className="text-faint">{'about' in t ? t.about : ''}</span>
              </span>
              <span className="measure text-right">{t.when}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Skills">
        <Skills />
      </Section>

      <Section
        title="Projects"
        aside={
          projects.length > 0 && (
            <Link to="/projects" className="link text-muted">
              All projects
            </Link>
          )
        }
      >
        <ProjectList items={projects.slice(0, 4)} />
      </Section>

      <Section
        title="Photography"
        aside={
          <Link to="/photography" className="link text-muted">
            All albums
          </Link>
        }
      >
        <p className="text-muted max-w-[34rem]">Events, street and travel, shot on the side.</p>
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
          {strip.map((a) => (
            <Link key={a.slug} to={`/photography/${a.slug}`} className="group block">
              <div className="aspect-[4/5] overflow-hidden bg-raised">
                <img
                  src={a.cover.src}
                  srcSet={a.cover.srcset}
                  sizes="(min-width: 768px) 25vw, 50vw"
                  alt={a.cover.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover opacity-85 transition-[opacity,transform] duration-700 ease-out-expo group-hover:opacity-100 group-hover:scale-[1.02]"
                />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-3">
                <span className="text-chalk">{a.title}</span>
                <span className="measure">{a.photos.length}</span>
              </div>
            </Link>
          ))}
        </div>
      </Section>
    </>
  )
}
