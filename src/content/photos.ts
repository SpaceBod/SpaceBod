import { useEffect, useState } from 'react'
import { site } from '../site'

export type Photo = {
  id: string
  src: string
  srcset?: string
  width: number
  height: number
  alt: string
  caption?: string
}

export type Album = {
  slug: string
  title: string
  description?: string
  order: number
  home: boolean
  cover: Photo
  photos: Photo[]
  source: 'local' | 'cloudinary'
}

type AlbumMeta = {
  title?: string
  description?: string
  order?: number
  home?: boolean
  cover?: string
  captions?: Record<string, string>
}

type Img = { src: string; w: number; h: number; srcset?: string }

const files = import.meta.glob<Img>('./photography/*/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}', {
  eager: true,
  import: 'default',
  query: { w: '640;1280;2000', withoutEnlargement: '', format: 'webp', as: 'img' },
})
const metas = import.meta.glob<AlbumMeta>('./photography/*/album.json', { eager: true, import: 'default' })

const titleCase = (s: string) => s.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
const humanName = (file: string) => titleCase(file.replace(/\.[^.]+$/, '').replace(/(\d+)$/, ' $1')).trim()

function localAlbums(): Album[] {
  const groups = new Map<string, { file: string; img: Img }[]>()
  for (const [path, img] of Object.entries(files)) {
    const [, slug, file] = path.match(/photography\/([^/]+)\/([^/]+)$/) ?? []
    if (!slug || slug.startsWith('_')) continue
    if (!groups.has(slug)) groups.set(slug, [])
    groups.get(slug)!.push({ file, img })
  }
  const albums: Album[] = []
  for (const [slug, list] of groups) {
    const meta = metas[`./photography/${slug}/album.json`] ?? {}
    list.sort((a, b) => a.file.localeCompare(b.file, undefined, { numeric: true }))
    const photos = list.map(({ file, img }) => ({
      id: `${slug}/${file}`,
      src: img.src,
      srcset: img.srcset,
      width: img.w,
      height: img.h,
      caption: meta.captions?.[file],
      alt: meta.captions?.[file] ?? `${meta.title ?? titleCase(slug)}: ${humanName(file)}`,
    }))
    const cover = photos.find((p) => p.id === `${slug}/${meta.cover}`) ?? photos[0]
    albums.push({
      slug,
      title: meta.title ?? titleCase(slug),
      description: meta.description,
      order: meta.order ?? 100,
      home: meta.home ?? true,
      cover,
      // The cover leads the album, so it's the first frame people see.
      photos: [cover, ...photos.filter((p) => p !== cover)],
      source: 'local',
    })
  }
  return albums
}

const LOCAL = localAlbums()

type CloudResource = {
  public_id: string
  version: number
  format: string
  width: number
  height: number
  created_at: string
  context?: { custom?: Record<string, string> }
}

const CACHE_KEY = 'photos:cloudinary:v1'

function cloudUrl(cloud: string, r: CloudResource, width: number) {
  return `https://res.cloudinary.com/${cloud}/image/upload/c_limit,w_${width},f_auto,q_auto/v${r.version}/${r.public_id}`
}

function toAlbums(cloud: string, resources: CloudResource[]): Album[] {
  const groups = new Map<string, { title: string; photos: (Photo & { at: string })[] }>()
  for (const r of resources) {
    const ctx = r.context?.custom ?? {}
    const folder = r.public_id.includes('/') ? r.public_id.split('/').slice(-2, -1)[0] : ''
    const title = ctx.album || (folder ? titleCase(folder) : 'Recent')
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    if (!groups.has(slug)) groups.set(slug, { title, photos: [] })
    const caption = ctx.caption || ctx.alt
    groups.get(slug)!.photos.push({
      id: r.public_id,
      src: cloudUrl(cloud, r, 1600),
      srcset: [640, 1280, 2000].map((w) => `${cloudUrl(cloud, r, w)} ${w}w`).join(', '),
      width: r.width,
      height: r.height,
      caption,
      alt: caption ?? title,
      at: r.created_at,
    })
  }
  return [...groups].map(([slug, g]) => {
    const photos = g.photos.sort((a, b) => b.at.localeCompare(a.at))
    return { slug, title: g.title, order: 0, home: true, cover: photos[0], photos, source: 'cloudinary' as const }
  })
}

async function fetchCloudinary(): Promise<Album[]> {
  const { cloudName, tag } = site.cloudinary
  if (!cloudName) return []
  const res = await fetch(`https://res.cloudinary.com/${cloudName}/image/list/${encodeURIComponent(tag)}.json`)
  if (!res.ok) throw new Error(`Cloudinary list ${res.status}`)
  const data = (await res.json()) as { resources: CloudResource[] }
  return toAlbums(cloudName, data.resources)
}

function readCache(): Album[] {
  try {
    return JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? '[]') as Album[]
  } catch {
    return []
  }
}

function merge(remote: Album[]): Album[] {
  const bySlug = new Map<string, Album>()
  for (const a of [...LOCAL].sort((a, b) => a.order - b.order)) bySlug.set(a.slug, a)
  for (const r of remote) {
    const existing = bySlug.get(r.slug)
    if (existing) {
      bySlug.set(r.slug, { ...existing, photos: [...r.photos, ...existing.photos], cover: r.cover })
    } else {
      bySlug.set(r.slug, r)
    }
  }
  return [...bySlug.values()].sort((a, b) => a.order - b.order)
}

export type Library = { albums: Album[]; status: 'ready' | 'loading' | 'error' }

export function usePhotoLibrary(): Library {
  const remoteEnabled = Boolean(site.cloudinary.cloudName)
  const [state, setState] = useState<Library>(() => ({
    albums: merge(remoteEnabled ? readCache() : []),
    status: remoteEnabled ? 'loading' : 'ready',
  }))

  useEffect(() => {
    if (!remoteEnabled) return
    let live = true
    fetchCloudinary()
      .then((remote) => {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(remote))
        if (live) setState({ albums: merge(remote), status: 'ready' })
      })
      .catch(() => live && setState((s) => ({ ...s, status: 'error' })))
    return () => {
      live = false
    }
  }, [remoteEnabled])

  return state
}
