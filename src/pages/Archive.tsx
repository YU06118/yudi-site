import '../styles/archive.css'
import { useEffect, useMemo, useState } from 'react'
import { versions, monthIndex, TIMELINE_START, TIMELINE_MONTHS, currentVersion } from '../data/versions'
import { archives, archiveForVersion } from '../data/archives'
import { ArchiveFrame } from '../components/ArchiveFrame'

export default function Archive() {
  const [selectedVersion, setSelectedVersion] = useState(currentVersion)
  const [openSlug, setOpenSlug] = useState<string | null>(
    () => archiveForVersion(currentVersion)?.slug ?? null,
  )

  useEffect(() => {
    for (const a of archives) {
      if (!versions.some((v) => v.version === a.version)) {
        console.error(`[archive] 版本 ${a.version}（${a.slug}）在 versions.ts 中不存在`)
      }
    }
  }, [])

  const selectedIndex = useMemo(() => {
    const found = versions.findIndex((v) => v.version === selectedVersion)
    return found < 0 ? versions.length - 1 : found
  }, [selectedVersion])

  const selected = versions[selectedIndex]
  const selectedArchive = archiveForVersion(selected.version)
  const selectedIsCurrent = selected.version === currentVersion

  const select = (version: string) => {
    setSelectedVersion(version)
    const archive = archiveForVersion(version)
    setOpenSlug(archive ? archive.slug : null)
  }

  const step = (offset: number) => {
    const next = selectedIndex + offset
    if (next < 0 || next >= versions.length) return
    select(versions[next].version)
  }

  const toggle = (slug: string) => setOpenSlug((cur) => (cur === slug ? null : slug))

  return (
    <div className="container page archive-page">
      <header className="page-head">
        <p className="label">11 / Archive</p>
        <h1 className="page-title">档案</h1>
        <p className="lead page-lead">从初三那个只有一个标题的网页，到现在。中间停过两次，一次中考，一次高考。</p>
        <p className="versions-note">版本号是我自己定的，不代表什么标准。早期改得勤，后来一年只动一两次，最近又多了起来。点时间轴上的一个节点，就只看那一版；原始文件没留下，全部按记录重做，不是当年的原样。</p>
      </header>

      <section className="archive-scale" aria-label="版本时间刻度">
        <div className="archive-scale__rail">
          {versions.map((v, i) => {
            const idx = monthIndex(v.date)
            const pct = TIMELINE_MONTHS > 1 ? (idx / (TIMELINE_MONTHS - 1)) * 100 : 0
            const isCurrent = v.version === currentVersion
            const isSelected = v.version === selected.version
            const hasArchive = Boolean(archiveForVersion(v.version))

            const showYear = i === 0 || versions[i - 1].date.slice(0, 4) !== v.date.slice(0, 4)
            return (
              <button
                key={v.version}
                type="button"
                className={`archive-scale__tick${isCurrent ? ' is-current' : ''}${hasArchive ? ' has-archive' : ''}${isSelected ? ' is-selected' : ''}`}
                style={{ left: `${Math.max(0, Math.min(100, pct))}%` }}
                title={`${v.version} · ${v.date}${v.label ? ' · ' + v.label : ''}`}
                aria-label={`看版本 ${v.version}，${v.date}${v.label ? '，' + v.label : ''}`}
                aria-pressed={isSelected}
                onClick={() => select(v.version)}
              >
                <span className="archive-scale__dot" aria-hidden="true" />
                {showYear && <span className="archive-scale__year mono" aria-hidden="true">{v.date.slice(0, 4)}</span>}
              </button>
            )
          })}
        </div>
        <div className="archive-scale__ends mono" aria-hidden="true">
          <span>{TIMELINE_START.year}.{String(TIMELINE_START.month).padStart(2, '0')}</span>
          <span>{versions[versions.length - 1]?.date}</span>
        </div>
      </section>

      <section className="archive-view" aria-label="所看版本">
        <div className="archive-view__head">
          <p className="archive-view__meta mono">
            <span>{selected.version}</span>
            <span>{selected.date}</span>
            {selectedIsCurrent && <span className="archive-view__tag">当前</span>}
          </p>
          <h2 className="archive-view__title">{selected.label}</h2>
          <p className="archive-view__note">{selected.note}</p>
        </div>

        <div className="archive-view__nav">
          <button
            type="button"
            className="archive-view__step"
            onClick={() => step(-1)}
            disabled={selectedIndex === 0}
          >
            上一版
          </button>
          <span className="archive-view__pos mono">{selectedIndex + 1} / {versions.length}</span>
          <button
            type="button"
            className="archive-view__step"
            onClick={() => step(1)}
            disabled={selectedIndex === versions.length - 1}
          >
            下一版
          </button>
        </div>

        {selectedArchive ? (
          <ArchiveFrame
            item={selectedArchive}
            open={openSlug === selectedArchive.slug}
            onToggle={toggle}
          />
        ) : (
          <p className="archive-view__empty">这一版没留档案。</p>
        )}
      </section>
    </div>
  )
}
