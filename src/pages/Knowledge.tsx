import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatChars, loadKbIndex, padOrder, sourceLabel, typeLabel } from '../data/knowledge'
import type { KbIndex } from '../data/knowledge'
import { Icon } from '../components/Icon'
import { Reveal } from '../components/Reveal'

export default function Knowledge() {
  const [index, setIndex] = useState<KbIndex | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let alive = true
    loadKbIndex()
      .then((data) => {
        if (alive) setIndex(data)
      })
      .catch((err: unknown) => {
        if (alive) setError(err instanceof Error ? err.message : '知识库索引加载失败')
      })
    return () => {
      alive = false
    }
  }, [])

  const libraries = useMemo(() => {
    if (!index) return []
    const q = query.trim().toLowerCase()
    if (!q) return index.libraries
    return index.libraries.filter((lib) =>
      [lib.name, lib.summary, lib.slug, ...Object.keys(lib.types)].join(' ').toLowerCase().includes(q),
    )
  }, [index, query])

  return (
    <div className="container page">
      <header className="page-head">
        <p className="label">07 / Knowledge</p>
        <h1 className="page-title">知识库</h1>
        <p className="lead page-lead">平时整理的东西都在这儿，按库归档，一篇一篇都能读。</p>
      </header>

      {error ? (
        <p className="kb-state" role="status">{error}</p>
      ) : !index ? (
        <p className="kb-state" role="status">正在装载知识库……</p>
      ) : (
        <>
          <div className="kb-stats">
            <div className="kb-stat">
              <span className="kb-stat__num mono">{index.stats.libraries}</span>
              <span className="kb-stat__label">个库</span>
            </div>
            <div className="kb-stat">
              <span className="kb-stat__num mono">{index.stats.docs}</span>
              <span className="kb-stat__label">篇文档</span>
            </div>
            <div className="kb-stat">
              <span className="kb-stat__num mono">{formatChars(index.stats.chars)}</span>
              <span className="kb-stat__label">正文总量</span>
            </div>
          </div>

          <section className="section">
            <div className="kb-toolbar">
              <div className="searchbox">
                <label htmlFor="kb-search" className="sr-only">搜索知识库</label>
                <input
                  id="kb-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="搜索库名、摘要、文件类型……"
                  className="searchbox__input"
                />
                <span className="mono searchbox__count" role="status">{libraries.length} 个库</span>
              </div>
            </div>

            {libraries.length > 0 ? (
              <div className="kb-grid">
                {libraries.map((lib, i) => {
                  const source = sourceLabel(lib.skipped)
                  const types = Object.keys(lib.types)
                  return (
                    <Reveal key={lib.slug} as="article" delay={i * 40} className="kb-card">
                      <div className="kb-card__head">
                        <span className="mono kb-card__order">{padOrder(lib.order)}</span>
                        <span className="mono kb-card__slug">{lib.slug}</span>
                      </div>
                      <h3 className="kb-card__name">
                        <Link to={`/knowledge/${lib.slug}/`}>{lib.name}</Link>
                      </h3>
                      {lib.summary ? <p className="kb-card__sum">{lib.summary}</p> : null}
                      <div className="kb-card__foot">
                        <span className="mono">{lib.docCount} 篇 · {formatChars(lib.chars)}</span>
                        {types.length ? <span className="mono">{types.map(typeLabel).join(' / ')}</span> : null}
                        {lib.docCount > 0 ? (
                          <Link to={`/knowledge/${lib.slug}/`} className="kb-card__more mono">
                            打开 <Icon name="arrow" size={14} />
                          </Link>
                        ) : (
                          <span className="mono kb-card__void">{source || '暂无正文'}</span>
                        )}
                      </div>
                    </Reveal>
                  )
                })}
              </div>
            ) : (
              <p className="empty-state" role="status">没有匹配的库。换个关键词试试。</p>
            )}
          </section>
        </>
      )}
    </div>
  )
}
