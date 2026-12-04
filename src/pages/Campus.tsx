import { Link } from 'react-router-dom'
import { timeline, clubs, campusNote } from '../data/campus'
import { Reveal } from '../components/Reveal'
import { Figure } from '../components/Figure'

export default function Campus() {
  return (
    <div className="container page">
      <header className="page-head">
        <p className="label">05 / Campus</p>
        <h1 className="page-title">校园与生活</h1>
        <p className="lead page-lead">每天走同一条路，慢慢就认得了。</p>
      </header>

      <section className="section">
        <div className="asym-4-8 grid-12">
          <div className="section-aside">
            <p className="label">时间线</p>
            <p className="section-aside__note">2026 秋 · 大一上</p>
          </div>
          <div className="section-main">
            <div className="timeline">
              {timeline.map((item, i) => (
                <Reveal key={item.date} delay={i * 60} className="timeline__item">
                  <span className="mono timeline__date">{item.date}</span>
                  <div>
                    <h3 className="timeline__title">{item.title}</h3>
                    <p className="timeline__desc">{item.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="divider" aria-hidden="true">* * *</div>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <p className="label section-label">社团</p>
        <div className="card-grid card-grid--2">
          {clubs.map((club, i) => (
            <Reveal key={club.name} delay={i * 60}>
              <article className="club-card">
                <div className="club-card__head">
                  <h3>{club.name}</h3>
                  <span className="label label--accent">{club.role}</span>
                </div>
                <p>{club.desc}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section section--tight">
        <div className="asym-4-8 grid-12">
          <div className="section-aside"><p className="label">随手记</p></div>
          <div className="section-main">
            <div className="prose">
              <h2>{campusNote.title}</h2>
              {campusNote.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
              <p><Link to="/journal/first-month-at-college/">读全文 →</Link></p>
            </div>
            <Figure caption="校园那条路（示意图）" label="图版">
              <div className="plate-placeholder plate-placeholder--wide" aria-hidden="true">
                <span className="plate-placeholder__glyph">路</span>
                <span className="mono plate-placeholder__meta">路上 · 2026 秋</span>
              </div>
            </Figure>
          </div>
        </div>
      </section>
    </div>
  )
}
