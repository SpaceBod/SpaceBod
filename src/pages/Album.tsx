import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { usePhotoLibrary } from '../content/photos'
import { Lightbox } from '../components/Lightbox'
import { NotFound } from './NotFound'

export function AlbumPage() {
  const { album = '' } = useParams()
  const { albums, status } = usePhotoLibrary()
  const [open, setOpen] = useState<number | null>(null)
  const a = albums.find((x) => x.slug === album)
  if (!a) return status === 'loading' ? <div className="min-h-[60vh]" /> : <NotFound />

  return (
    <>
      <title>{`${a.title} · Photography · Gian-Luca Fenocchi`}</title>
      <div className="px-6 md:px-10 pt-12 md:pt-16">
        <Link to="/photography" className="link text-muted text-[0.95rem]">
          Photography
        </Link>
        <div className="mt-10 flex items-baseline justify-between gap-6">
          <h1 className="text-[clamp(2.2rem,4.6vw,3.8rem)] font-[470] leading-[1] tracking-[-0.035em] [font-stretch:112%]">{a.title}</h1>
          <span className="measure">{a.photos.length} frames</span>
        </div>
        {a.description && <p className="mt-4 max-w-[36rem] text-muted">{a.description}</p>}
      </div>

      <div className="px-6 md:px-10 mt-12 columns-1 sm:columns-2 lg:columns-3 gap-3 [&>*]:mb-3">
        {a.photos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setOpen(i)}
            className="group block w-full break-inside-avoid cursor-zoom-in"
            aria-label={`Open ${p.alt}`}
          >
            <img
              src={p.src}
              srcSet={p.srcset}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              alt={p.alt}
              width={p.width}
              height={p.height}
              loading={i < 6 ? 'eager' : 'lazy'}
              decoding="async"
              className="block h-auto w-full bg-raised transition-opacity duration-500 group-hover:opacity-90"
            />
          </button>
        ))}
      </div>

      {open !== null && <Lightbox photos={a.photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  )
}
