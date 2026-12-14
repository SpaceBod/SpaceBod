import type { ReactNode } from 'react'
import { site } from '../site'

const ICONS: Record<string, ReactNode> = {
  GitHub: (
    <path
      fill="currentColor"
      stroke="none"
      d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"
    />
  ),
  LinkedIn: (
    <>
      <rect x="1.25" y="1.25" width="13.5" height="13.5" rx="2" />
      <path d="M4.75 7v4.5M4.75 4.6v.05M7.5 11.5V7m0 2.1c0-1.2.9-2.1 2-2.1s1.75.8 1.75 2v2.5" />
    </>
  ),
  Instagram: (
    <>
      <rect x="1.25" y="1.25" width="13.5" height="13.5" rx="3.75" />
      <circle cx="8" cy="8" r="3.1" />
      <path d="M11.9 4.1v.05" />
    </>
  ),
  Email: (
    <>
      <rect x="1.25" y="3" width="13.5" height="10" rx="1.5" />
      <path d="m1.75 4 6.25 5 6.25-5" />
    </>
  ),
}

export function SocialLinks({ className = '' }: { className?: string }) {
  const links = [...site.links, { label: 'Email', href: `mailto:${site.email}` }]
  return (
    <ul className={`flex items-center gap-5 ${className}`}>
      {links.map((l) => (
        <li key={l.label}>
          <a
            href={l.href}
            {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
            aria-label={l.label}
            title={l.label}
            className="group flex items-center gap-2 text-muted transition-colors duration-200 hover:text-chalk"
          >
            <svg
              viewBox="0 0 16 16"
              width="17"
              height="17"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {ICONS[l.label]}
            </svg>
            <span className="max-lg:sr-only text-[0.95rem]">{l.label}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
