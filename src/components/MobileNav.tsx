import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { navItems } from '../data/site'
import { Icon } from './Icon'

type Props = { open: boolean; onClose: () => void }

export function MobileNav({ open, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>('a, button')
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="mobilenav" role="dialog" aria-modal="true" aria-label="站点导航">
      <div className="mobilenav__backdrop" onClick={onClose} aria-hidden="true" />
      <div className="mobilenav__panel" ref={panelRef}>
        <div className="mobilenav__head">
          <span className="label">目录</span>
          <button ref={closeRef} type="button" className="mobilenav__close" onClick={onClose} aria-label="关闭菜单">
            <Icon name="close" size={24} />
          </button>
        </div>
        <nav aria-label="移动端主导航">
          {navItems.map((item, i) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={onClose}
              className={({ isActive }) => `mobilenav__link${isActive ? ' is-active' : ''}`}
            >
              <span className="mono mobilenav__num">0{i + 1}</span>
              <span>{item.label}</span>
              <span className="mobilenav__en mono">{item.en}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
