export type Project = {
  slug: string
  title: string
  year?: string
  summary?: string
  tags: string[]
  links: { label: string; href: string }[]
  cover?: string
  draft: boolean
  order: number
  html: string
}

type Md = { data: Record<string, unknown>; html: string }

const docs = import.meta.glob<Md>('./projects/*.md', { eager: true, import: 'default' })
const covers = import.meta.glob<string>('./projects/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  import: 'default',
  query: { w: '1600', withoutEnlargement: '', format: 'webp' },
})

function load(): Project[] {
  const out: Project[] = []
  for (const [path, { data: fm, html }] of Object.entries(docs)) {
    const slug = path.replace(/^.*\/|\.md$/g, '')
    if (slug.startsWith('_')) continue
    const draft = Boolean(fm.draft)
    if (draft && !import.meta.env.DEV) continue
    const cover = typeof fm.cover === 'string' ? (covers[`./projects/${fm.cover}`] ?? fm.cover) : undefined
    out.push({
      slug,
      title: String(fm.title ?? slug),
      year: fm.year != null ? String(fm.year) : undefined,
      summary: fm.summary ? String(fm.summary) : undefined,
      tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
      links: Array.isArray(fm.links) ? (fm.links as Project['links']) : [],
      cover,
      draft,
      order: typeof fm.order === 'number' ? fm.order : 100,
      html,
    })
  }
  return out.sort((a, b) => a.order - b.order || (b.year ?? '').localeCompare(a.year ?? ''))
}

export const projects = load()
export const getProject = (slug: string) => projects.find((p) => p.slug === slug)
