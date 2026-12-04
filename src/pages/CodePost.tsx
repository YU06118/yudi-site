import { Link, Navigate, useParams } from 'react-router-dom'
import { getCodeItem, getCodeAdjacent } from '../data/code'
import { site } from '../data/site'

export default function CodePost() {
  const { slug } = useParams()
  const item = getCodeItem(slug)

  if (!item) return <Navigate to="/404" replace />
  const { prev, next } = getCodeAdjacent(item.slug)

  return (
    <article className="container page article-page">
      <header className="article-head">
        <p className="label"><Link to="/code/">代码</Link> / {item.kind} / 全文</p>
        <h1 className="article-title">{item.title}</h1>
        <p className="article-sub">{item.subtitle}</p>
        <div className="article-meta mono">
          <span>{site.author}</span>
          <span>{item.date}</span>
          <span>{item.readingTime}</span>
        </div>
      </header>

      <div className="article-plate" aria-hidden="true">
        <span className="article-plate__glyph">{item.glyph}</span>
        <span className="mono article-plate__label">YUDI · CODE</span>
      </div>

      <div className="article-body prose">
        {item.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        {item.quote && <blockquote>{item.quote}</blockquote>}
        <div className="divider" aria-hidden="true">* * *</div>
        <div className="tag-row">
          {item.tags.map((tag) => <span key={tag} className="tag mono"># {tag}</span>)}
        </div>
      </div>

      <section className="article-code" id="full-code">
        <h2>完整代码 · {item.codeCaption}</h2>
        <pre><code>{item.code}</code></pre>
      </section>

      <nav className="article-next" aria-label="前后作品">
        {prev ? (
          <Link to={`/code/${prev.slug}/`} className="article-next__prev">
            <span aria-hidden="true">←</span> <span className="label">上一个 · {prev.title}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link to={`/code/${next.slug}/`} className="article-next__next">
            <span className="label">下一个 · {next.title}</span> <span aria-hidden="true">→</span>
          </Link>
        ) : <span />}
      </nav>
    </article>
  )
}
