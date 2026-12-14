export type Project = {
  slug: string
  title: string
  year?: string
  summary?: string
  role?: string
  where?: string
  period?: string
  headings: { id: string; text: string }[]
  tags: string[]
  links: { label: string; href: string }[]
  cover?: string
  draft: boolean
  order: number
  html: string
}

type Md = { data: Record<string, unknown>; html: string }

const plain = (h: string) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"')

function withAnchors(html: string) {
  const headings: Project['headings'] = []
  const out = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
    const text = plain(inner)
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    headings.push({ id, text })
    return `<h2 id="${id}">${inner}</h2>`
  })
  return { html: out, headings }
}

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
      role: fm.role ? String(fm.role) : undefined,
      where: fm.where ? String(fm.where) : undefined,
      period: fm.period ? String(fm.period) : undefined,
      tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
      links: Array.isArray(fm.links) ? (fm.links as Project['links']) : [],
      cover,
      draft,
      order: typeof fm.order === 'number' ? fm.order : 100,
      ...withAnchors(html),
    })
  }
  return out.sort((a, b) => a.order - b.order || (b.year ?? '').localeCompare(a.year ?? ''))
}

export const projects = load()
export const getProject = (slug: string) => projects.find((p) => p.slug === slug)
