import { Link } from 'react-router'
import { usePhotoLibrary } from '../content/photos'
import { PageHeader } from '../components/PageHeader'

export function Photography() {
  const { albums, status } = usePhotoLibrary()
  return (
    <>
      <title>Photography · Gian-Luca Fenocchi</title>
      <PageHeader title="Photography">Events, street and travel, shot on the side.</PageHeader>
      <div className="px-6 md:px-10 mt-16 md:mt-20 space-y-16 md:space-y-20">
        {albums.map((a) => (
          <Link key={a.slug} to={`/photography/${a.slug}`} className="group block">
            <div className="flex items-baseline justify-between gap-4 border-t border-rule pt-4">
              <h2 className="text-[1.25rem] font-[520] tracking-[-0.015em] [font-stretch:108%] underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-200 group-hover:decoration-sanguine">
                {a.title}
              </h2>
              <span className="measure">{a.photos.length} frames</span>
            </div>
            {a.description && <p className="mt-2 text-muted">{a.description}</p>}
            <div className="mt-5 flex gap-2 overflow-hidden h-[clamp(9rem,18vw,15rem)]">
              {a.photos.slice(0, 8).map((p) => (
                <img
                  key={p.id}
                  src={p.src}
                  srcSet={p.srcset}
                  sizes="30vw"
                  alt={p.alt}
                  width={p.width}
                  height={p.height}
                  loading="lazy"
                  decoding="async"
                  style={{ aspectRatio: `${p.width} / ${p.height}` }}
                  className="h-full w-auto shrink-0 bg-raised object-cover opacity-80 transition-opacity duration-500 group-hover:opacity-100"
                />
              ))}
            </div>
          </Link>
        ))}
        {status === 'loading' && <p className="measure">checking for new photos…</p>}
        {status === 'error' && <p className="measure">couldn't reach the photo library; showing saved albums.</p>}
      </div>
    </>
  )
}
