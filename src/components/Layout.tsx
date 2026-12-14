import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { site } from '../site'
import { setTheme, useTheme } from '../theme'

const nav = [
  { to: '/projects', label: 'Projects' },
  { to: '/photography', label: 'Photography' },
]

export function Layout() {
  const { pathname } = useLocation()
  const onHero = pathname === '/'
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-ground focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className={`${onHero ? 'absolute' : 'sticky bg-ground/90 backdrop-blur-sm'} top-0 inset-x-0 z-40`}>
        <div className="flex items-baseline justify-between gap-6 px-6 md:px-10 py-5">
          <Link to="/" className="whitespace-nowrap text-[0.95rem] font-[560] tracking-[-0.01em] [font-stretch:108%] hover:text-chalk">
            {site.shortName}
          </Link>
          <nav className="flex items-baseline gap-5 sm:gap-6 text-[0.95rem]">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `transition-colors duration-200 ${isActive ? 'text-chalk' : 'text-muted hover:text-chalk'}`
                }
              >
                {n.label}
              </NavLink>
            ))}
            <a href="#contact" className="text-muted hover:text-chalk transition-colors duration-200">
              Contact
            </a>
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}

function ThemeToggle() {
  const theme = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className="-m-2 self-center p-2 text-muted transition-colors duration-200 hover:text-chalk"
    >
      <svg
        viewBox="0 0 16 16"
        width="15"
        height="15"
        aria-hidden="true"
        className={`transition-transform duration-500 ease-out-expo ${theme === 'light' ? 'rotate-180' : ''}`}
      >
        <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" />
      </svg>
    </button>
  )
}

function Footer() {
  return (
    <footer id="contact" className="border-t border-rule mt-32">
      <div className="px-6 md:px-10 pt-16 pb-10 grid gap-12 md:grid-cols-[1fr_auto] items-end">
        <div>
          <p className="text-muted">Get in touch</p>
          <a
            href={`mailto:${site.email}`}
            className="link mt-3 inline-block text-[clamp(1.6rem,4vw,2.8rem)] font-[460] tracking-[-0.025em] [font-stretch:110%] text-chalk"
          >
            {site.email}
          </a>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {site.links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="link text-muted" target="_blank" rel="noreferrer">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="px-6 md:px-10 pb-8 flex justify-between gap-4">
        <span className="measure">© {new Date().getFullYear()} {site.name}</span>
        <span className="measure">London</span>
      </div>
    </footer>
  )
}
