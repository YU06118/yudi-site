import '../styles/archive.css'
import { useEffect, useMemo, useState } from 'react'
import { versions, monthIndex, TIMELINE_MONTHS, currentVersion } from '../data/versions'
import { archives, archiveForVersion } from '../data/archives'
import { ArchiveFrame } from '../components/ArchiveFrame'

export default function Archive() {
  const [openSlug, setOpenSlug] = useState<string | null>(null)


  useEffect(() => {
    for (const a of archives) {
      if (!versions.some((v) => v.version === a.version)) {
        console.error(`[archive] 版本 ${a.version}（${a.slug}）在 versions.ts 中不存在`)
      }
    }
  }, [])

  const grouped = useMemo(() => {
    const m = new Map<string, typeof versions>()
    for (const v of versions) {
      const year = v.date.slice(0, 4)
      if (!m.has(year)) m.set(year, [])
      m.get(year)!.push(v)
    }
    return [...m.entries()].sort(([a], [b]) => a.localeCompare(b))
  }, [])

  const toggle = (slug: string) => setOpenSlug((cur) => (cur === slug ? null : slug))

  const jumpTo = (version: string) => {
    document.getElementById(`version-${version}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="container page archive-page">
      <header className="page-head">
        <p className="label">10 / Archive</p>
        <h1 className="page-title">档案</h1>
        <p className="lead page-lead">从初三那个只有一个标题的网页，到现在。中间停过两次，一次中考，一次高考。</p>
        <p className="versions-note">版本号是我自己定的，不代表什么标准。早期改得勤，后来一年只动一两次，最近又多了起来。二十六版都能点开看，原始文件没留下，全部按记录重做，不是当年的原样。</p>
      </header>

      {}
      <section className="archive-scale" aria-label="版本时间刻度">
        <div className="archive-scale__rail">
          {versions.map((v, i) => {
            const idx = monthIndex(v.date)
            const pct = TIMELINE_MONTHS > 1 ? (idx / (TIMELINE_MONTHS - 1)) * 100 : 0
            const isCurrent = v.version === currentVersion
            const hasArchive = Boolean(archiveForVersion(v.version))

            const showYear = i === 0 || versions[i - 1].date.slice(0, 4) !== v.date.slice(0, 4)
            return (
              <button
                key={v.version}
                type="button"
                className={`archive-scale__tick${isCurrent ? ' is-current' : ''}${hasArchive ? ' has-archive' : ''}`}
                style={{ left: `${Math.max(0, Math.min(100, pct))}%` }}
                title={`${v.version} · ${v.date}${v.label ? ' · ' + v.label : ''}`}
                aria-label={`跳到版本 ${v.version}，${v.date}`}
                onClick={() => jumpTo(v.version)}
              >
                <span className="archive-scale__dot" aria-hidden="true" />
                {showYear && <span className="archive-scale__year mono" aria-hidden="true">{v.date.slice(0, 4)}</span>}
              </button>
            )
          })}
        </div>
        <div className="archive-scale__ends mono" aria-hidden="true">
          <span>2022.11</span><span>2026.11</span>
        </div>
      </section>

      <div className="archive-groups">
        {grouped.map(([year, items]) => (
          <section className="archive-group" key={year}>
            <h2 className="archive-group__year mono">{year}</h2>
            <ol className="archive-list">
              {items.map((v) => {
                const archive = archiveForVersion(v.version)
                return (
                  <li
                    key={v.version}
                    id={`version-${v.version}`}
                    className={`archive-item${archive ? ' has-archive' : ''}`}
                  >
                    <div className="archive-item__row">
                      <span className="mono archive-item__ver">{v.version}</span>
                      <span className="mono archive-item__date">{v.date}</span>
                      <div className="archive-item__body">
                        <h3 className="archive-item__label">{v.label}</h3>
                        <p className="archive-item__note">{v.note}</p>
                      </div>
                    </div>
                    {archive && (
                      <ArchiveFrame item={archive} open={openSlug === archive.slug} onToggle={toggle} />
                    )}
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  )
}
