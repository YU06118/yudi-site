import { Link, Navigate, useParams } from 'react-router-dom'
import { getPost, postsByDate } from '../data/journal'
import { site } from '../data/site'

export default function JournalPost() {
  const { slug } = useParams()
  const post = getPost(slug)

  if (!post) return <Navigate to="/404" replace />


  const currentIndex = postsByDate.findIndex((p) => p.slug === post.slug)
  const prev = currentIndex > 0 ? postsByDate[currentIndex - 1] : undefined
  const next = currentIndex < postsByDate.length - 1 ? postsByDate[currentIndex + 1] : undefined

  return (
    <article className="container page article-page">
      <header className="article-head">
        <p className="label">
          <Link to="/journal/">文章</Link> / {post.category}
        </p>
        <h1 className="article-title">{post.title}</h1>
        <p className="article-sub">{post.subtitle}</p>
        <div className="article-meta mono">
          <span>{site.author}</span>
          <span>{post.date}</span>
          <span>{post.readingTime}</span>
        </div>
      </header>

      <div className="article-plate" aria-hidden="true">
        <span className="article-plate__glyph">{post.glyph}</span>
        <span className="mono article-plate__label">YUDI · JOURNAL</span>
      </div>

      {}
      <div className="article-body prose">
        {post.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        {post.quote && <blockquote>{post.quote}</blockquote>}
        <div className="divider" aria-hidden="true">* * *</div>
        <div className="tag-row">
          {post.tags.map((tag) => <span key={tag} className="tag mono"># {tag}</span>)}
        </div>
      </div>

      <nav className="article-next" aria-label="前后文章">
        {prev ? (
          <Link to={`/journal/${prev.slug}/`} className="article-next__prev">
            <span aria-hidden="true">←</span> <span className="label">上一篇 · {prev.title}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link to={`/journal/${next.slug}/`} className="article-next__next">
            <span className="label">下一篇 · {next.title}</span> <span aria-hidden="true">→</span>
          </Link>
        ) : <span />}
      </nav>
    </article>
  )
}
