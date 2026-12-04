import { useId, useRef } from 'react'
import type { ArchiveItem } from '../data/archives'

type Props = {
  item: ArchiveItem

  open: boolean

  onToggle: (slug: string) => void
}

export function ArchiveFrame({ item, open, onToggle }: Props) {
  const panelId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const frameTitle = `${item.title}（${item.version}）`

  return (
    <div className={`archive-frame${open ? ' is-open' : ''}`}>
      <div className="archive-frame__head">
        <div className="archive-frame__meta">
          <span className="mono archive-frame__ver">{item.version}</span>
          <span className="mono archive-frame__date">{item.date}</span>
        </div>
        <h3 className="archive-frame__title">{item.title}</h3>
        <p className="archive-frame__note">{item.note}</p>
      </div>

      <div className="archive-frame__preview" aria-hidden="true" hidden={open}>
        {item.cover ? (
          <img className="archive-frame__cover" src={item.cover} alt="" width={1200} height={630} loading="lazy" decoding="async" />
        ) : (

          <div className="archive-frame__placeholder">
            <span className="mono">v{item.version}</span>
          </div>
        )}
      </div>

      <button
        ref={triggerRef}
        type="button"
        className="archive-frame__toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onToggle(item.slug)}
      >
        {open ? '收起' : '打开这一版'} <span aria-hidden="true">{open ? '↑' : '↗'}</span>
      </button>

      {open && (
        <div id={panelId} className="archive-frame__panel">
          <iframe
            src={`${import.meta.env.BASE_URL.replace(/\/$/, '')}${item.entry}`}
            title={frameTitle}
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        </div>
      )}
    </div>
  )
}
