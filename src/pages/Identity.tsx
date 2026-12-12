import { Logo } from '../components/Logo'
import { Reveal } from '../components/Reveal'
import { DrawSquare } from '../components/DrawSquare'

const colors = [
  { name: '墨', en: 'INK', hex: '#1B1B1F', css: 'var(--brand-ink)', use: '正文 · 深底' },
  { name: '纸', en: 'PAPER', hex: '#F6F4EF', css: 'var(--brand-paper)', use: '基底' },
  { name: '雾', en: 'MIST', hex: '#9A9AA0', css: 'var(--brand-mist)', use: '次级信息' },
  { name: '铜', en: 'BRONZE', hex: '#9C8464', css: 'var(--brand-bronze)', use: '唯一点缀' },
]

const typeSpecs = [
  { label: '中文标题', font: '思源宋体', size: '40–64pt', spacing: '字距 +10–24' },
  { label: '西文标题', font: 'Oranienbaum', size: '20–52pt', spacing: '字距 +6–12' },
  { label: '正文', font: 'MiSans', size: '12–14pt', spacing: '行距 ×2' },
]

export default function Identity() {
  return (
    <div className="container page identity-page">
      <header className="page-head">
        <p className="label">08 / Identity</p>
        <h1 className="page-title">标志解读</h1>
        <p className="lead page-lead">Logo 最早就是一个方框，右上角留了个口。没想太多，只是觉得全封死有点闷。</p>
      </header>

      {}
      <section className="identity-hero">
        <div className="identity-hero__mark"><Logo size={180} /></div>
        <div className="identity-hero__text">
          <p className="label">主标志 / Primary Mark</p>
          <h2>余地 · YUDAVID</h2>
          <p className="mono identity-hero__slogan">一个方框，右上角留了个口</p>
          <p className="identity-hero__note">安全空间 = 字标高 × 0.5</p>
        </div>
      </section>

      {}
      <section className="section section--tight">
        <p className="label section-label">动手 / Try it</p>
        <h2 className="section-h">自己画一个方框</h2>
        <p className="section-intro">Logo 就是一个方框，右上角留了口。在这里画一个试试。</p>
        <DrawSquare />
      </section>

      {}
      <section className="section">
        <p className="label section-label">构成 / Anatomy</p>
        <div className="anatomy-grid">
          <Reveal className="anatomy-item">
            <div className="anatomy-item__glyph"><Logo size={90} /></div>
            <h3>方框的开口</h3>
            <p>这个口后来成了固定特征。试过封上，反而不好认。</p>
          </Reveal>
          <Reveal delay={80} className="anatomy-item">
            <div className="anatomy-item__dot" aria-hidden="true" />
            <h3>右上角铜点</h3>
            <p>右上角那个铜点，一开始是随手加的；后来觉得像盖章，就留着了。它不放大、不改色，算是这个 logo 的固定动作。</p>
          </Reveal>
          <Reveal delay={160} className="anatomy-item">
            <div className="anatomy-item__line" aria-hidden="true" />
            <h3>线宽 1.5pt</h3>
            <p>线宽定在 1.5pt。试过更细，手机上看不清；再粗就笨了。</p>
          </Reveal>
        </div>
      </section>

      {}
      <section className="section section--tight">
        <p className="label section-label">标志系统 / Logo System</p>
        <div className="version-grid">
          <div className="version-card">
            <div className="version-card__stage version-card__stage--paper"><Logo size={72} bronze /></div>
            <p className="label">墨黑版</p>
            <p className="mono version-card__meta">纸底 · INK ON PAPER</p>
          </div>
          <div className="version-card">
            <div className="version-card__stage version-card__stage--ink"><Logo size={72} bronze /></div>
            <p className="label">反白版</p>
            <p className="mono version-card__meta">墨底 · REVERSE</p>
          </div>
          <div className="version-card">
            <div className="version-card__stage version-card__stage--paper"><Logo size={72} variant="outline" /></div>
            <p className="label">线稿版</p>
            <p className="mono version-card__meta">描边 · LINE ONLY</p>
          </div>
        </div>
      </section>

      {}
      <section className="section section--tight">
        <p className="label section-label">色彩 / Color — 主要用这四个颜色；其他颜色基本不用。</p>
        <div className="color-grid">
          {colors.map((c, i) => (
            <Reveal key={c.hex} delay={i * 50} className="color-card">
              <div className="color-card__swatch" style={{ background: c.css }} />
              <div className="color-card__info">
                <h3>{c.name} · {c.en}</h3>
                <p className="mono">{c.hex}</p>
                <p className="color-card__use">{c.use}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="identity-caption">页面用亮纸底色，和这四个颜色放一起还算顺眼。</p>
      </section>

      {}
      <section className="section section--tight">
        <p className="label section-label">字体 / Typography</p>
        <div className="type-table">
          {typeSpecs.map((t) => (
            <div key={t.label} className="type-row">
              <span className="type-row__label label">{t.label}</span>
              <span className="type-row__font">{t.font}</span>
              <span className="mono type-row__size">{t.size}</span>
              <span className="mono type-row__spacing">{t.spacing}</span>
            </div>
          ))}
        </div>
        <p className="identity-caption">
          正文和标签用 MiSans；标签字号小一点，字距拉开，别太抢。
        </p>
      </section>

      {}
      <section className="section section--tight">
        <p className="label section-label">延展 / Extension</p>
        <div className="prose container container--narrow">
          <p>头像只用图形，不加字。横幅放左边，右边空着。</p>
          <div className="divider" aria-hidden="true">* * *</div>
        </div>
      </section>
    </div>
  )
}
