import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatChars, loadKbLibrary, padOrder, sourceLabel, typeLabel } from '../data/knowledge'
import type { KbLibrary } from '../data/knowledge'
import { setPageTitle } from '../lib/pageTitle'

export default function KnowledgeLibrary() {
  const { library = '' } = useParams()
  const [data, setData] = useState<KbLibrary | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let alive = true
    setData(null)
    setError('')
    setQuery('')
    loadKbLibrary(library)
      .then((payload) => {
        if (alive) setData(payload)
      })
      .catch((err: unknown) => {
        if (alive) setError(err instanceof Error ? err.message : '知识库加载失败')
      })
    return () => {
      alive = false
    }
  }, [library])

  useEffect(() => {
    if (data) setPageTitle(`/knowledge/${library}/`, `${data.name} · 知识库`)
  }, [data, library])

  const docs = useMemo(() => {
    if (!data) return []
    const q = query.trim().toLowerCase()
    if (!q) return data.docs
    return data.docs.filter((doc) => [doc.title, doc.source, doc.type].join(' ').toLowerCase().includes(q))
  }, [data, query])

  return (
    <div className="container page">
      <header className="page-head">
        <p className="label">
          <Link to="/knowledge/">知识库</Link> / {data ? padOrder(data.order) : '--'}
        </p>
        <h1 className="page-title">{data ? data.name : '知识库'}</h1>
        {data?.summary ? <p className="lead page-lead">{data.summary}</p> : null}
      </header>

      {error ? (
        <p className="kb-state" role="status">
          {error}
          <Link to="/knowledge/" className="kb-state__back mono">返回知识库</Link>
        </p>
      ) : !data ? (
        <p className="kb-state" role="status">正在装载……</p>
      ) : (
        <>
          <div className="kb-stats">
            <div className="kb-stat">
              <span className="kb-stat__num mono">{data.docs.length}</span>
              <span className="kb-stat__label">篇文档</span>
            </div>
            <div className="kb-stat">
              <span className="kb-stat__num mono">{formatChars(data.chars)}</span>
              <span className="kb-stat__label">正文总量</span>
            </div>
            <div className="kb-stat">
              <span className="kb-stat__num mono">{data.updatedAt || '--'}</span>
              <span className="kb-stat__label">最近更新</span>
            </div>
          </div>

          <section className="section">
            <div className="kb-toolbar">
              <div className="searchbox">
                <label htmlFor="kb-doc-search" className="sr-only">在本库内搜索</label>
                <input
                  id="kb-doc-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="搜索文档标题、文件名……"
                  className="searchbox__input"
                />
                <span className="mono searchbox__count" role="status">{docs.length} 篇</span>
              </div>
            </div>

            {docs.length > 0 ? (
              <ol className="kb-doclist">
                {docs.map((doc) => (
                  <li key={doc.slug} className="kb-doclist__item">
                    <span className="mono kb-doclist__no">{doc.slug.slice(1)}</span>
                    <Link to={`/knowledge/${library}/${doc.slug}/`} className="kb-doclist__title">
                      {doc.title}
                    </Link>
                    <span className="mono kb-doclist__meta">{typeLabel(doc.type)} · {formatChars(doc.chars)}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="empty-state" role="status">
                {data.docs.length ? '没有匹配的文档。换个关键词试试。' : `这个库只有原件，没有可读正文${sourceLabel(data.skipped) ? `（${sourceLabel(data.skipped)}）` : ''}。`}
              </p>
            )}
          </section>
        </>
      )}
    </div>
  )
}
