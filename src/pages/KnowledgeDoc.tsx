import { Fragment, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatChars, loadKbDoc, loadKbLibrary, padOrder, typeLabel } from '../data/knowledge'
import type { KbBlock, KbDoc, KbLibrary } from '../data/knowledge'
import { setPageTitle } from '../lib/pageTitle'

type Chunk =
  | { kind: 'list'; ordered: boolean; items: string[] }
  | { kind: 'block'; block: KbBlock }

function toChunks(blocks: KbBlock[]): Chunk[] {
  const chunks: Chunk[] = []
  blocks.forEach((block) => {
    if (block.t === 'li') {
      const last = chunks[chunks.length - 1]
      const ordered = Boolean(block.o)
      if (last && last.kind === 'list' && last.ordered === ordered) {
        last.items.push(block.x)
        return
      }
      chunks.push({ kind: 'list', ordered, items: [block.x] })
      return
    }
    chunks.push({ kind: 'block', block })
  })
  return chunks
}

function KbBody({ blocks }: { blocks: KbBlock[] }) {
  const chunks = useMemo(() => toChunks(blocks), [blocks])
  return (
    <div className="kb-body">
      {chunks.map((chunk, i) => {
        if (chunk.kind === 'list') {
          const ListTag = chunk.ordered ? 'ol' : 'ul'
          return (
            <ListTag key={i} className="kb-body__list">
              {chunk.items.map((item, j) => <li key={j}>{item}</li>)}
            </ListTag>
          )
        }
        const block = chunk.block
        if (block.t === 'h') {
          const HeadingTag = block.l <= 3 ? 'h3' : 'h4'
          return <HeadingTag key={i} className={`kb-body__h${block.l <= 3 ? 3 : 4}`}>{block.x}</HeadingTag>
        }
        if (block.t === 'quote') return <blockquote key={i} className="kb-body__quote">{block.x}</blockquote>
        if (block.t === 'code') {
          return (
            <Fragment key={i}>
              {block.lang ? <p className="mono kb-body__codehit">{block.lang}</p> : null}
              <pre className="kb-body__code"><code>{block.x}</code></pre>
            </Fragment>
          )
        }
        if (block.t === 'table') {
          return (
            <div key={i} className="kb-body__tablewrap">
              <table className="kb-table">
                <tbody>
                  {block.rows.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, c) => (
                        r === 0 ? <th key={c}>{cell}</th> : <td key={c}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
        return <p key={i} className="kb-body__p">{block.x}</p>
      })}
    </div>
  )
}

export default function KnowledgeDoc() {
  const { library = '', doc = '' } = useParams()
  const [meta, setMeta] = useState<KbLibrary | null>(null)
  const [data, setData] = useState<KbDoc | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    setData(null)
    setError('')
    loadKbLibrary(library)
      .then((payload) => {
        if (alive) setMeta(payload)
      })
      .catch(() => {
        if (alive) setMeta(null)
      })
    loadKbDoc(library, doc)
      .then((payload) => {
        if (alive) setData(payload)
      })
      .catch((err: unknown) => {
        if (alive) setError(err instanceof Error ? err.message : '文档加载失败')
      })
    return () => {
      alive = false
    }
  }, [library, doc])

  useEffect(() => {
    if (data) setPageTitle(`/knowledge/${library}/${doc}/`, `${data.title} · 知识库`)
  }, [data, library, doc])

  const position = useMemo(() => {
    if (!meta) return { prev: undefined, next: undefined }
    const at = meta.docs.findIndex((item) => item.slug === doc)
    if (at < 0) return { prev: undefined, next: undefined }
    return { prev: meta.docs[at - 1], next: meta.docs[at + 1] }
  }, [meta, doc])

  return (
    <article className="container page kb-doc">
      <header className="kb-doc__head">
        <p className="label">
          <Link to="/knowledge/">知识库</Link>
          {' / '}
          <Link to={`/knowledge/${library}/`}>{meta ? meta.name : library}</Link>
          {' / '}
          {data ? data.slug.slice(1) : '--'}
        </p>
        <h1 className="kb-doc__title">{data ? data.title : '正在装载……'}</h1>
        {data ? (
          <div className="article-meta mono">
            <span>{typeLabel(data.type)}</span>
            <span>{formatChars(data.chars)}</span>
            <span>{data.source}</span>
            {meta ? <span>{padOrder(meta.order)} 号库</span> : null}
          </div>
        ) : null}
      </header>

      {error ? (
        <p className="kb-state" role="status">
          {error}
          <Link to={`/knowledge/${library}/`} className="kb-state__back mono">返回本库</Link>
        </p>
      ) : !data ? (
        <p className="kb-state" role="status">正在装载……</p>
      ) : (
        <KbBody blocks={data.blocks} />
      )}

      <nav className="article-next" aria-label="前后文档">
        {position.prev ? (
          <Link to={`/knowledge/${library}/${position.prev.slug}/`} className="article-next__prev">
            <span aria-hidden="true">←</span> <span className="label">上一篇 · {position.prev.title}</span>
          </Link>
        ) : <span />}
        {position.next ? (
          <Link to={`/knowledge/${library}/${position.next.slug}/`} className="article-next__next">
            <span className="label">下一篇 · {position.next.title}</span> <span aria-hidden="true">→</span>
          </Link>
        ) : <span />}
      </nav>
    </article>
  )
}
