import { useEffect, useRef } from 'react'
import type { Photo } from '../content/photos'

type Props = { photos: Photo[]; index: number; onIndex: (i: number) => void; onClose: () => void }

export function Lightbox({ photos, index, onIndex, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const touchX = useRef<number | null>(null)
  const p = photos[index]
  const go = (d: number) => onIndex((index + d + photos.length) % photos.length)

  useEffect(() => {
    const dlg = ref.current
    if (!dlg) return
    dlg.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    for (const d of [1, -1]) {
      const n = photos[(index + d + photos.length) % photos.length]
      const img = new Image()
      img.srcset = n.srcset ?? ''
      img.src = n.src
    }
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        touchX.current = null
      }}
      className="m-0 h-full max-h-none w-full max-w-none bg-ground/96 p-0 text-chalk backdrop:bg-ground/80 open:flex flex-col"
      aria-label={p.alt}
    >
      <div className="flex items-baseline justify-between px-6 md:px-10 py-5">
        <span className="measure">
          {String(index + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
        </span>
        <button type="button" onClick={() => ref.current?.close()} className="text-muted hover:text-chalk transition-colors">
          Close
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 md:px-20" onClick={(e) => e.target === e.currentTarget && ref.current?.close()}>
        <img
          key={p.id}
          src={p.src}
          srcSet={p.srcset}
          sizes="100vw"
          alt={p.alt}
          className="max-h-full max-w-full object-contain animate-[fade_400ms_var(--ease-out-expo)]"
        />
        <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-0 inset-y-0 w-1/4 md:w-20 cursor-w-resize group">
          <Chevron dir="left" />
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-0 inset-y-0 w-1/4 md:w-20 cursor-e-resize group">
          <Chevron dir="right" />
        </button>
      </div>
      <p className="min-h-14 px-6 md:px-10 py-5 text-muted">{p.caption}</p>
    </dialog>
  )
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`hidden md:block mx-auto size-6 stroke-muted group-hover:stroke-chalk transition-colors ${dir === 'left' ? '' : 'rotate-180'}`}
      fill="none"
      strokeWidth="1.25"
      aria-hidden
    >
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}
