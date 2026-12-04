import { useEffect, useRef, useState } from 'react'

type Style = 'flow' | 'orbit' | 'stack' | 'grid'
type Palette = 'mint' | 'amber' | 'paper'

const PALETTES: Record<Palette, { paper: string; ink: string; faint: string; a: string; c: string }> = {

  mint:  { paper: '#f5f1ed', ink: '#443235', faint: '#6f5a5d', a: '#496631', c: '#9C8464' },
  amber: { paper: '#eae4df', ink: '#443235', faint: '#6b5457', a: '#9C8464', c: '#496631' },
  paper: { paper: '#F6F4EF', ink: '#1B1B1F', faint: '#6f5a5d', a: '#443235', c: '#9A9AA0' },
}

const TITLES: Record<Style, [string, string]> = {
  flow:  ['流向', '按分类看支出走向'],
  orbit: ['同心', '按月份看开销圈层'],
  stack: ['堆积', '按天看花费堆叠'],
  grid:  ['点阵', '一笔一格，排成日历'],
}

function rng(s: number) {
  let x = s | 0 || 1
  return () => { x ^= x << 13; x ^= x >> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000 }
}
function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

export function PosterStudio() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [style, setStyle] = useState<Style>('flow')
  const [palette, setPalette] = useState<Palette>('mint')
  const [density, setDensity] = useState(60)
  const [seed, setSeed] = useState(() => (Math.random() * 0x7fffffff) | 0)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const W = cv.width, H = cv.height
    const P = PALETTES[palette]
    const R = rng(seed)
    const n = density

    ctx.fillStyle = P.paper; ctx.fillRect(0, 0, W, H)
    const grains = Math.floor(W * H / 900)
    for (let i = 0; i < grains; i++) {
      ctx.fillStyle = hexA(P.ink, 0.012 + R() * 0.02)
      ctx.fillRect(R() * W, R() * H, 1, 1)
    }
    ctx.strokeStyle = hexA(P.faint, 0.32); ctx.lineWidth = 1
    ctx.strokeRect(52.5, 52.5, W - 105, H - 105)
    ctx.strokeStyle = P.a; ctx.lineWidth = 2
    ctx.beginPath(); ctx.moveTo(52, 52); ctx.lineTo(92, 52); ctx.moveTo(52, 52); ctx.lineTo(52, 92); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(W - 52, H - 52); ctx.lineTo(W - 92, H - 52); ctx.moveTo(W - 52, H - 52); ctx.lineTo(W - 52, H - 92); ctx.stroke()

    const x0 = 90, x1 = W - 90, y0 = 260, y1 = H - 160

    if (style === 'flow') {
      const lines = Math.floor(48 + n * 1.5)
      for (let i = 0; i < lines; i++) {
        let x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0)
        const len = 16 + R() * 34, dir = (i / lines) * Math.PI * 2
        ctx.strokeStyle = hexA(i % 9 === 0 ? P.c : P.a, 0.14 + R() * 0.4)
        ctx.lineWidth = i % 9 === 0 ? 1.5 : 0.8
        ctx.beginPath(); ctx.moveTo(x, y)
        for (let s = 0; s < len; s++) {
          const ang = dir + Math.cos(x * 0.006) * 1.3 + Math.sin(y * 0.005) * 0.9
          x += Math.cos(ang) * 4.2; y += Math.sin(ang) * 4.2
          if (x < x0 || x > x1 || y < y0 || y > y1) break
          ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
      for (let i = 0; i < Math.floor(n * 0.5); i++) {
        ctx.fillStyle = hexA(P.ink, 0.18 + R() * 0.25)
        ctx.beginPath(); ctx.arc(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 1.2 + R() * 2.4, 0, Math.PI * 2); ctx.fill()
      }
    } else if (style === 'orbit') {
      const cx = W / 2, cy = (260 + H - 160) / 2
      const maxR = Math.min(W * 0.32, (H - 420) * 0.46)
      const rings = Math.floor(10 + n * 0.16)
      for (let k = 1; k <= rings; k++) {
        const rad = maxR * (k / rings), start = R() * Math.PI * 2, sweep = (0.35 + R() * 1.5) * Math.PI
        ctx.strokeStyle = hexA(k % 5 === 0 ? P.c : P.a, 0.16 + (1 - k / rings) * 0.4)
        ctx.lineWidth = k % 5 === 0 ? 2 : 1
        ctx.beginPath(); ctx.arc(cx, cy, rad, start, start + sweep); ctx.stroke()
        if (k % 3 === 0) {
          const ticks = Math.floor(12 + n * 0.2)
          for (let t = 0; t < ticks; t++) {
            const a2 = (t / ticks) * Math.PI * 2
            ctx.strokeStyle = hexA(P.faint, 0.3); ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(cx + Math.cos(a2) * (rad - 5), cy + Math.sin(a2) * (rad - 5))
            ctx.lineTo(cx + Math.cos(a2) * (rad + (t % 5 === 0 ? 9 : 4)), cy + Math.sin(a2) * (rad + (t % 5 === 0 ? 9 : 4)))
            ctx.stroke()
          }
        }
      }
      for (let i = 0; i < Math.floor(n * 0.7); i++) {
        const a = R() * Math.PI * 2, rad = R() * maxR * 1.06
        ctx.fillStyle = hexA(i % 6 === 0 ? P.c : P.ink, 0.2 + R() * 0.4)
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 1.5 + R() * 3, 0, Math.PI * 2); ctx.fill()
      }
      ctx.fillStyle = hexA(P.ink, 0.5); ctx.font = '12px ui-monospace, monospace'
      ctx.textAlign = 'center'; ctx.fillText('R = ' + maxR.toFixed(0), cx, cy + 5); ctx.textAlign = 'left'
    } else if (style === 'stack') {
      const top = 268, bottom = H - 160
      const rows = Math.floor(12 + n * 0.24), rowH = (bottom - top) / rows
      for (let r = 0; r < rows; r++) {
        const y = top + r * rowH + rowH * 0.28, hgt = rowH * 0.44
        let x = x0
        while (x < x1 - 8) {
          const w = 12 + R() * 92
          if (x + w > x1) break
          const fill = R()
          ctx.fillStyle = hexA(fill > 0.86 ? P.c : (fill > 0.5 ? P.a : P.ink), 0.1 + fill * 0.5)
          ctx.fillRect(x, y, w - 3, hgt)
          if (fill > 0.86) { ctx.strokeStyle = hexA(P.ink, 0.35); ctx.lineWidth = 0.6; ctx.strokeRect(x - 0.5, y - 0.5, w - 2, hgt + 1) }
          x += w
        }
      }
      ctx.strokeStyle = hexA(P.faint, 0.4); ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(x0 - 18.5, top); ctx.lineTo(x0 - 18.5, bottom); ctx.stroke()
      for (let i = 0; i <= rows; i += 4) {
        const y = top + (bottom - top) * (i / rows)
        ctx.beginPath(); ctx.moveTo(x0 - 24, y + 0.5); ctx.lineTo(x0 - 13, y + 0.5); ctx.stroke()
      }
    } else {
      const cols = Math.floor(10 + n * 0.14)
      const stepX = (x1 - x0) / cols, stepY = Math.max(36, stepX * 0.92)
      const rows = Math.floor((y1 - y0) / stepY)
      const pts: { x: number; y: number; on: boolean }[] = []
      for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
        pts.push({ x: x0 + c * stepX + (R() - 0.5) * 10, y: y0 + r * stepY + (R() - 0.5) * 10, on: R() > 0.45 })
      }
      ctx.lineWidth = 0.8
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]; if (!a.on) continue
        const right = pts[i + 1], down = pts[i + (cols + 1)]
        if (right?.on && R() > 0.35) { ctx.strokeStyle = hexA(P.a, 0.12 + R() * 0.28); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(right.x, right.y); ctx.stroke() }
        if (down?.on && R() > 0.5) { ctx.strokeStyle = hexA(P.faint, 0.12 + R() * 0.2); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(down.x, down.y); ctx.stroke() }
      }
      for (let i = 0; i < pts.length; i++) {
        if (!pts[i].on) continue
        ctx.fillStyle = hexA(i % 11 === 0 ? P.c : P.ink, 0.2 + R() * 0.45)
        ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, 1.2 + R() * 3.4, 0, Math.PI * 2); ctx.fill()
      }
    }

    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = P.a; ctx.font = '600 15px ui-monospace, monospace'
    ctx.fillText('简记 / JIANJI', 76, 96)
    ctx.fillStyle = P.faint; ctx.font = '12px ui-monospace, monospace'
    ctx.fillText('DATA STUDY  ·  ' + String(seed % 100000).padStart(5, '0'), 76, 118)
    ctx.fillStyle = P.ink; ctx.font = '600 46px Georgia, serif'
    ctx.fillText(TITLES[style][0], 76, 180)
    ctx.fillStyle = P.faint; ctx.font = '15px -apple-system, "PingFang SC", sans-serif'
    ctx.fillText(TITLES[style][1], 76, 208)
    ctx.strokeStyle = hexA(P.faint, 0.35); ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(76, 226.5); ctx.lineTo(W - 76, 226.5); ctx.stroke()
    ctx.fillStyle = P.faint; ctx.font = '11px ui-monospace, monospace'
    ctx.fillText('JIANJI · DATA STUDY', 76, H - 76)
    ctx.textAlign = 'right'; ctx.fillText(style.toUpperCase() + ' / ' + density + '%', W - 76, H - 76); ctx.textAlign = 'left'
  }, [style, palette, density, seed])

  const download = () => {
    const a = document.createElement('a')
    a.download = `简记海报-${style}-${seed % 100000}.png`
    a.href = ref.current!.toDataURL('image/png')
    document.body.appendChild(a); a.click(); a.remove()
  }

  return (
    <div className="lab-studio">
      <figure className="figure">
        <div className="figure__plate">
          <canvas ref={ref} width={900} height={1200} className="lab-poster" aria-label="程序化生成的简记主题海报" />
        </div>
        <figcaption><span className="figure__label">图版 — </span>算法生成，SEED {String(seed % 100000).padStart(5, '0')}</figcaption>
      </figure>
      <div className="lab-controls">
        <p className="label">构图</p>
        <div className="lab-chips" role="group" aria-label="选择构图">
          {(['flow', 'orbit', 'stack', 'grid'] as Style[]).map((s) => (
            <button key={s} type="button" className={`lab-chip${style === s ? ' is-active' : ''}`} aria-pressed={style === s} onClick={() => setStyle(s)}>
              {{ flow: '流向', orbit: '同心', stack: '堆积', grid: '点阵' }[s]}
            </button>
          ))}
        </div>
        <p className="label">配色</p>
        <div className="lab-chips" role="group" aria-label="选择配色">
          {(['mint', 'amber', 'paper'] as Palette[]).map((p) => (
            <button key={p} type="button" className={`lab-chip${palette === p ? ' is-active' : ''}`} aria-pressed={palette === p} onClick={() => setPalette(p)}>
              {{ mint: '橄榄', amber: '古铜', paper: '墨色' }[p]}
            </button>
          ))}
        </div>
        <p className="label">密度 <span className="mono">{density}</span></p>
        <input type="range" min={20} max={100} value={density} onChange={(e) => setDensity(Number(e.target.value))} aria-label="图案密度" />
        <div className="lab-actions">
          <button type="button" className="lab-btn lab-btn--primary" onClick={() => setSeed((Math.random() * 0x7fffffff) | 0)}>换一张 <span aria-hidden="true">⟳</span></button>
          <button type="button" className="lab-btn" onClick={download}>下载 PNG <span aria-hidden="true">↓</span></button>
        </div>
        <p className="lab-note">生成在浏览器本地完成，图片不上传。</p>
      </div>
    </div>
  )
}
