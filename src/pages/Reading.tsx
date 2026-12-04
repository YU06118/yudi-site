import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { books, readingNote } from '../data/reading'
import type { BookStatus } from '../data/reading'
import { FilterBar } from '../components/FilterBar'
import { Reveal } from '../components/Reveal'

type Filter = '全部' | BookStatus

export default function Reading() {
  const [filter, setFilter] = useState<Filter>('全部')
  const list = useMemo(
    () => (filter === '全部' ? books : books.filter((b) => b.status === filter)),
    [filter],
  )

  return (
    <div className="container page">
      <header className="page-head">
        <p className="label">04 / Reading</p>
        <h1 className="page-title">阅读与笔记</h1>
        <p className="lead page-lead">我读科幻没什么计划，一般是晚上熄灯前看二十分钟；看不懂的地方先跳，第二天再翻。</p>
      </header>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="label">书架</p>
            <h2 className="section-h">六本科幻</h2>
          </div>
          <FilterBar categories={['在读', '读完', '想读'] as const} active={filter} onChange={setFilter} />
        </div>

        <div className="book-grid">
          {list.map((book, i) => (
            <Reveal key={book.title} delay={i * 55}>
              <article className="book-card">
                <div className="book-card__spine" aria-hidden="true">
                  <span>{book.catNo}</span>
                  <span className="book-card__glyph">{book.glyph ?? book.title.slice(0, 1)}</span>
                </div>
                <div className="book-card__body">
                  <div className="book-card__meta">
                    <span className={`book-status status--${book.status}`}>{book.status}</span>
                    <span className="mono">{book.year}</span>
                  </div>
                  <h3 className="book-card__title"><Link to={`/reading/${book.slug}/`}>{book.title}</Link></h3>
                  <p className="book-card__author">{book.author}</p>
                  <p className="book-card__note">{book.note}</p>
                  {book.excerpt && <blockquote className="book-card__quote">{book.excerpt}</blockquote>}
                  <p className="card-more"><Link to={`/reading/${book.slug}/`}>读这篇 →</Link></p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section section--tight">
        <div className="container container--narrow prose">
          <p className="label">随手记</p>
          <h2>{readingNote.title}</h2>
          {readingNote.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          <div className="divider" aria-hidden="true">* * *</div>
        </div>
      </section>
    </div>
  )
}
