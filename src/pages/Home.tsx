import { Link } from 'react-router-dom'
import { site, navItems } from '../data/site'
import { postIndexByDate } from '../data/journalIndex'
import { Reveal } from '../components/Reveal'
import { Logo } from '../components/Logo'

const nowItems = [
  { no: '01', label: '在学', title: 'HCIA 网络技术', desc: '这周在配静态路由。两台 PC 第一次 ping 通，网关还填错了一次。', path: '/study/' },
  { no: '02', label: '在写', title: '这个个人站', desc: '第一次用 React + TypeScript 做站。颜色和字号做成变量，改一处全站跟着变；也第一次知道 CSS 能这么麻烦。', path: '/code/' },
  { no: '03', label: '在读', title: '《基地》', desc: '读到第二本。心理史学还没完全看懂，但“群体能算出来，个人算不出来”这个设定挺有意思。', path: '/reading/' },
]

export default function Home() {
  return (
    <>
      {}
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__logo"><Logo size={96} decorative /></div>
          <p className="label hero__eyebrow">YUDAVID · A PERSONAL SITE</p>
          <h1 className="hero__title">{site.name}</h1>
          <p className="hero__tagline">{site.tagline}</p>
          <div className="hero__identity">
            <span>{site.identity}</span>
            <span className="mono">EST. 2026</span>
          </div>
          <p className="lead hero__lead">{site.intro}</p>
          <div className="divider" aria-hidden="true">* * *</div>
        </div>
      </section>

      {}
      <section className="section section--tight">
        <div className="container">
          <div className="asym-4-8 grid-12">
            <div className="section-aside">
              <p className="label">最近在弄的</p>
            </div>
            <div className="section-main">
              <h2 className="section-h">最近在弄的三样</h2>
              <div className="now-list">
                {nowItems.map((item, i) => (
                  <Reveal key={item.no} delay={i * 60} className="now-item">
                    <span className="mono now-item__no">{item.no}</span>
                    <div className="now-item__body">
                      <span className="label now-item__label">{item.label}</span>
                      <h3 className="now-item__title">
                        <Link to={item.path}>{item.title}</Link>
                      </h3>
                      <p className="now-item__desc">{item.desc}</p>
                    </div>
                    <Link to={item.path} className="now-item__go mono" aria-label={`查看${item.title}`}>↗</Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="section">
        <div className="container">
          <p className="label section-label">目录</p>
          <div className="home-nav">
            {navItems.slice(1).map((item, i) => (
              <Reveal key={item.path} delay={i * 50} className="home-nav__item">
                <Link to={item.path}>
                  <span className="mono home-nav__no">{String(i + 2).padStart(2, '0')}</span>
                  <span className="home-nav__cn">{item.label}</span>
                  <span className="home-nav__en mono">{item.en}</span>
                  <span className="home-nav__arrow" aria-hidden="true">→</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {}
      <section className="section section--tight">
        <div className="container">
          <div className="section-head">
            <p className="label">文章</p>
            <Link to="/journal/" className="mono section-head__more">全部文章 →</Link>
          </div>
          <div className="card-grid">
            {postIndexByDate.slice(0, 3).map((post, i) => (
              <Reveal key={post.slug} delay={i * 60}>
                <article className="mini-card">
                  <span className="label mini-card__cat">{post.category}</span>
                  <h3 className="mini-card__title">
                    <Link to={`/journal/${post.slug}/`}>{post.title}</Link>
                  </h3>
                  <p className="mini-card__excerpt">{post.excerpt}</p>
                  <span className="mono mini-card__date">{post.date}</span>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section hero-closing">
        <div className="container container--narrow">
          <p className="hero-closing__text">
            就写到这。<br />
            <span className="mono">— {site.author}</span>
          </p>
        </div>
      </section>
    </>
  )
}
