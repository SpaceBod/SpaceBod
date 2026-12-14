import type { ReactNode } from 'react'

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="px-6 md:px-10 pt-16 md:pt-24">
      <h1 className="text-[clamp(2.4rem,5vw,4.2rem)] font-[470] leading-[0.98] tracking-[-0.035em] [font-stretch:114%]">{title}</h1>
      {children && <div className="mt-5 max-w-[36rem] text-muted leading-relaxed">{children}</div>}
    </div>
  )
}
