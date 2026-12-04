import { Link } from 'react-router-dom'
import { site, navItems } from '../data/site'
import { currentVersion } from '../data/versions'
import { Icon } from './Icon'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div>
            <div className="footer__brand-row">
              <Logo size={36} decorative />
              <p className="footer__brand">{site.name}</p>
            </div>
            <p className="footer__tag">{site.tagline} · {site.identity}</p>
          </div>
          <nav className="footer__nav" aria-label="页脚导航">
            {navItems.map((item) => (
              <Link key={item.path} to={item.path}>{item.label}</Link>
            ))}
          </nav>
          <div className="footer__social">
            <a href={site.github} target="_blank" rel="noreferrer noopener" aria-label={`GitHub ${site.githubHandle}`}>
              <Icon name="github" size={18} /> <span className="mono">{site.githubHandle}</span>
            </a>
            <a href={`mailto:${site.email}`}>
              <Icon name="mail" size={18} /> <span className="mono">Email</span>
              <span className="sr-only">（发送邮件）</span>
            </a>
          </div>
        </div>
        <div className="footer__bottom">
          <span className="mono">© {new Date().getFullYear()} {site.author}</span>
          <span className="mono">v{currentVersion} · Built with React + TypeScript</span>
          <a
            href="#top"
            className="footer__top-link mono"
            onClick={(e) => {
              e.preventDefault()
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            回到顶部 <Icon name="top" size={14} />
          </a>
        </div>
      </div>
    </footer>
  )
}
