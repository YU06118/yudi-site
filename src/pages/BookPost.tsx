import { Link, Navigate, useParams } from 'react-router-dom'
import { getBook, getBookAdjacent } from '../data/reading'
import { site } from '../data/site'

export default function BookPost() {
  const { slug } = useParams()
  const book = getBook(slug)

  if (!book) return <Navigate to="/404" replace />
  const { prev, next } = getBookAdjacent(book.slug)

  return (
    <article className="container page article-page">
      <header className="article-head">
        <p className="label"><Link to="/reading/">书架</Link> / {book.status} / 札记</p>
        <h1 className="article-title">{book.title}</h1>
        <p className="article-sub">{book.author} · {book.year} · {book.subtitle}</p>
        <div className="article-meta mono">
          <span>{site.author}</span>
          <span>{book.catNo}</span>
          <span>{book.readingTime}</span>
        </div>
      </header>

      <div className="article-plate" aria-hidden="true">
        <span className="article-plate__glyph">{book.glyph ?? book.title.slice(0, 1)}</span>
        <span className="mono article-plate__label">YUDI · SHELF</span>
      </div>

      <div className="article-body prose">
        {book.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        {book.quote && <blockquote>{book.quote}</blockquote>}
        {book.excerpt && <blockquote>{book.excerpt}</blockquote>}
        <div className="divider" aria-hidden="true">* * *</div>
      </div>

      <nav className="article-next" aria-label="前后书目">
        {prev ? (
          <Link to={`/reading/${prev.slug}/`} className="article-next__prev">
            <span aria-hidden="true">←</span> <span className="label">上一本 · {prev.title}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link to={`/reading/${next.slug}/`} className="article-next__next">
            <span className="label">下一本 · {next.title}</span> <span aria-hidden="true">→</span>
          </Link>
        ) : <span />}
      </nav>
    </article>
  )
}
