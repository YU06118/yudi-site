import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { codeItems, codeSnippet } from '../data/code'
import { FilterBar } from '../components/FilterBar'
import { Reveal } from '../components/Reveal'
import { Figure } from '../components/Figure'

type Filter = '全部' | '练习' | '项目'

export default function Code() {
  const [filter, setFilter] = useState<Filter>('全部')
  const items = useMemo(
    () => (filter === '全部' ? codeItems : codeItems.filter((i) => i.kind === filter)),
    [filter],
  )

  return (
    <div className="container page">
      <header className="page-head">
        <p className="label">03 / Code</p>
        <h1 className="page-title">代码与练习</h1>
        <p className="lead page-lead">代码写得不算多，先保证每一行都能讲清楚为什么这么写。</p>
      </header>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="label">作品</p>
            <h2 className="section-h">练习与项目</h2>
          </div>
          <FilterBar categories={['练习', '项目'] as const} active={filter} onChange={setFilter} />
        </div>

        <div className="card-grid">
          {items.map((item, i) => (
            <Reveal key={item.title} delay={i * 60}>
              <article className="work-card">
                <div className="work-card__top">
                  <span className="label label--accent">{item.kind}</span>
                  <span className="mono work-card__date">{item.date}</span>
                </div>
                <h3 className="work-card__title"><Link to={`/code/${item.slug}/`}>{item.title}</Link></h3>
                <p className="work-card__desc">{item.desc}</p>
                <p className="card-more"><Link to={`/code/${item.slug}/`}>读全文 →</Link></p>
                <div className="tag-row">
                  {item.tags.map((tag) => <span key={tag} className="tag mono">{tag}</span>)}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section section--tight">
        <div className="asym-4-8 grid-12">
          <div className="section-aside">
            <p className="label">片段</p>
          </div>
          <div className="section-main">
            <Link to="/code/snippet/" className="snippet-link">
              <Figure caption={codeSnippet.caption}>
                <pre><code>{codeSnippet.code}</code></pre>
              </Figure>
            </Link>
            <p className="label"><Link to="/code/snippet/">{codeSnippet.label} · 打开这段代码 →</Link></p>
          </div>
        </div>
      </section>
    </div>
  )
}
