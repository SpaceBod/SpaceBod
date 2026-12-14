import type { ReactNode } from 'react'

export function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="px-6 md:px-10 mt-28 md:mt-36">
      <div className="grid gap-y-8 md:grid-cols-[minmax(10rem,1fr)_minmax(0,3fr)] md:gap-x-10">
        <div className="flex items-baseline justify-between md:block">
          <h2 className="text-[1.05rem] font-[560] tracking-[-0.01em] [font-stretch:108%]">{title}</h2>
          {aside && <div className="md:mt-3 text-[0.95rem]">{aside}</div>}
        </div>
        <div>{children}</div>
      </div>
    </section>
  )
}
