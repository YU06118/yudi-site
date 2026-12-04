import { useCallback, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { site, navItems } from '../data/site'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { MobileNav } from './MobileNav'

export function Masthead() {
  const [menuOpen, setMenuOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)


  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    requestAnimationFrame(() => triggerRef.current?.focus())
  }, [])

  return (
    <>
      <header className="masthead">
        <div className="container masthead__inner">
          <Link to="/" className="masthead__brand" aria-label={`${site.name} 首页`}>
            <span className="masthead__logo"><Logo size={30} decorative /></span>
            <span className="masthead__brandtext">
              <span className="masthead__cn">{site.name}</span>
              <span className="masthead__en">{site.nameEn} · {site.tagline}</span>
            </span>
          </Link>

          <nav className="masthead__nav" aria-label="主导航">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) => `masthead__link${isActive ? ' is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
            ref={triggerRef}
            type="button"
            className="masthead__menu"
            onClick={() => setMenuOpen(true)}
            aria-label="打开菜单"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
          >
            <Icon name="menu" size={24} />
          </button>
        </div>
      </header>
      <div id="mobile-nav"><MobileNav open={menuOpen} onClose={closeMenu} /></div>
    </>
  )
}
