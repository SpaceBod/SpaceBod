import { Link } from 'react-router'

export function NotFound() {
  return (
    <div className="px-6 md:px-10 pt-24 md:pt-32 min-h-[50vh]">
      <title>Not found · Gian-Luca Fenocchi</title>
      <p className="measure">404</p>
      <h1 className="mt-4 text-[clamp(2rem,4vw,3.2rem)] font-[470] tracking-[-0.03em] [font-stretch:112%]">Nothing at this address.</h1>
      <p className="mt-6 text-muted">
        Try the <Link to="/" className="link text-chalk">home page</Link>.
      </p>
    </div>
  )
}
