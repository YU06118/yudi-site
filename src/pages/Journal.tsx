import { useMemo, useState } from 'react'
import { postsByDate, journalCategories } from '../data/journal'
import type { JournalCategory } from '../data/journal'
import { FilterBar } from '../components/FilterBar'
import { JournalCard } from '../components/JournalCard'

type Filter = '全部' | JournalCategory

export default function Journal() {
  const [category, setCategory] = useState<Filter>('全部')
  const [query, setQuery] = useState('')

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return postsByDate.filter((p) => {
      const catOk = category === '全部' || p.category === category
      const qOk = !q || [p.title, p.subtitle, p.excerpt, ...p.tags].join(' ').toLowerCase().includes(q)
      return catOk && qOk
    })
  }, [category, query])

  return (
    <div className="container page">
      <header className="page-head">
        <p className="label">06 / Journal</p>
        <h1 className="page-title">文章</h1>
        <p className="lead page-lead">写下来，主要是怕以后忘。</p>
      </header>

      <section className="section">
        {}
        <div className="journal-toolbar">
          <FilterBar categories={journalCategories} active={category} onChange={setCategory} />
          <div className="searchbox">
            <label htmlFor="journal-search" className="sr-only">搜索文章</label>
            <input
              id="journal-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索标题、标签……"
              className="searchbox__input"
            />
            <span className="mono searchbox__count" role="status">{list.length} 篇</span>
          </div>
        </div>

        {list.length > 0 ? (
          <div className="journal-grid">
            {list.map((post, i) => <JournalCard key={post.slug} post={post} index={i} />)}
          </div>
        ) : (
          <p className="empty-state" role="status">没有匹配的文章。试试别的关键词。</p>
        )}
      </section>
    </div>
  )
}
