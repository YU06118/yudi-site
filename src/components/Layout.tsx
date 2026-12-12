import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Masthead } from './Masthead'
import { Footer } from './Footer'
import { SkipLink } from './SkipLink'
import { navItems, site } from '../data/site'
import { routeMeta, postTitles, codeTitles, bookTitles, snippetTitle } from '../data/routes'
import { customTitle, subscribeTitle } from '../lib/pageTitle'

const BASE_TITLE = `${site.name} · ${site.tagline}`

const norm = (p: string) => (p === '/' ? '/' : p.replace(/\/+$/, ''))

function titleFor(raw: string): string {
  const pathname = norm(raw)
  if (pathname === '/') return BASE_TITLE
  if (pathname === '/code/snippet') return `${snippetTitle} · ${site.name}`
  const matchers: [string, Record<string, string>][] = [
    ['/journal/', postTitles],
    ['/code/', codeTitles],
    ['/reading/', bookTitles],
  ]
  for (const [prefix, table] of matchers) {
    if (pathname.startsWith(prefix)) {
      const title = table[pathname.slice(prefix.length)]
      if (title) return `${title} · ${site.name}`
    }
  }

  const meta = routeMeta.find((r) => norm(r.path) === pathname)
  if (meta) return meta.title
  const nav = navItems.find((n) => norm(n.path) === pathname)
  return nav ? `${nav.label} · ${site.name}` : `404 · ${site.name}`
}

export function Layout() {
  const location = useLocation()

  useEffect(() => {
    const apply = () => {
      document.title = customTitle(location.pathname) || titleFor(location.pathname)
    }
    apply()
    return subscribeTitle(apply)
  }, [location.pathname])

  return (
    <>
      <SkipLink />
      <Masthead />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </>
  )
}
