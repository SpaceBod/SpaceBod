import type { ReactNode } from 'react'
import { site } from '../site'

const ICONS: Record<string, ReactNode> = {
  code: <path d="M5 4 1.5 8 5 12M11 4l3.5 4-3.5 4" />,
  cloud: <path d="M4.5 12.5h7a3 3 0 0 0 .3-5.98A4.25 4.25 0 0 0 3.6 7.7a2.4 2.4 0 0 0 .9 4.8z" />,
  database: (
    <>
      <ellipse cx="8" cy="3.75" rx="5" ry="1.75" />
      <path d="M3 3.75v8.5C3 13.22 5.24 14 8 14s5-.78 5-1.75v-8.5M3 8c0 .97 2.24 1.75 5 1.75S13 8.97 13 8" />
    </>
  ),
  screen: (
    <>
      <rect x="1.5" y="2.5" width="13" height="8.5" rx="1" />
      <path d="M5.5 14h5M8 11v3" />
    </>
  ),
  arm: (
    <>
      <path d="M3 14h6M6 14V9.1l3.2-3.2L13 7.5" />
      <circle cx="6" cy="9" r="1.2" />
      <circle cx="10" cy="5" r="1.2" />
    </>
  ),
  chip: (
    <>
      <rect x="4.5" y="4.5" width="7" height="7" rx="1" />
      <path d="M6.5 2v2.5M9.5 2v2.5M6.5 11.5V14M9.5 11.5V14M2 6.5h2.5M2 9.5h2.5M11.5 6.5H14M11.5 9.5H14" />
    </>
  ),
  bolt: <path d="M9 1.5 3.5 9h4l-1 5.5L12.5 7h-4z" />,
}

export function Skills() {
  return (
    <ul>
      {site.skills.map((s) => (
        <li
          key={s.area}
          className="grid gap-x-8 gap-y-3 border-t border-rule py-5 first:border-t-0 first:pt-0 md:grid-cols-[11rem_minmax(0,1fr)] md:items-baseline"
        >
          <span className="flex items-center gap-2.5 text-chalk">
            <svg
              viewBox="0 0 16 16"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0 translate-y-[1px] text-faint"
            >
              {ICONS[s.icon]}
            </svg>
            {s.area}
          </span>
          <ul className="flex flex-wrap gap-2">
            {s.items.map((item) => {
              const [name, detail] = typeof item === 'string' ? [item] : item
              return (
                <li key={name} className="rounded-full border border-rule px-3 py-1 text-[0.9rem] leading-snug text-muted">
                  <span className={detail ? 'text-chalk' : undefined}>{name}</span>
                  {detail && <span className="text-faint"> · {detail}</span>}
                </li>
              )
            })}
          </ul>
        </li>
      ))}
    </ul>
  )
}
