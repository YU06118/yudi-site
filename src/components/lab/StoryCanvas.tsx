import { useEffect, useRef } from 'react'

export function StoryCanvas({ kind }: { kind: 'scatter' | 'stream' | 'bars' }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const styles = getComputedStyle(document.documentElement)
    const css = (n: string, f: string) => styles.getPropertyValue(n).trim() || f
    const rgb = (h: string): [number, number, number] => {
      const s = h.replace('#', '')
      return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]
    }
    const INK = rgb(css('--ink', '#443235'))
    const ACCENT = rgb(css('--accent', '#496631'))
    const BRONZE = rgb(css('--bronze', '#9C8464'))
    const rgba = (c: [number, number, number], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`
    const hash = (n: number) => {
      n = (n << 13) ^ n
      return ((n * (n * n * 60493 + 19990303) + 1376312589) & 0x7fffffff) / 0x7fffffff
    }

    function setup() {
      const rect = cv!.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height))
      cv!.width = Math.round(w * dpr); cv!.height = Math.round(h * dpr)
      const c = cv!.getContext('2d')!
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      return { c, w, h }
    }

    function scatter(c: CanvasRenderingContext2D, w: number, h: number, p: number) {
      c.clearRect(0, 0, w, h)
      const n = 40, pad = 22
      for (let i = 0; i < n; i++) {
        const x = pad + hash(i * 7 + 2) * (w - pad * 2)
        const y = pad + hash(i * 19 + 5) * (h - pad * 2)
        const appear = Math.max(0, Math.min(1, (p - i / n * 0.55) * 3))
        const r = (1.4 + hash(i * 31 + 1) * 2.8) * appear
        const tint = hash(i * 13 + 9) > 0.8 ? ACCENT : (hash(i * 23 + 4) > 0.88 ? BRONZE : INK)
        c.fillStyle = rgba(tint, 0.28 + hash(i * 17 + 8) * 0.3)
        c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill()
        if (i % 6 === 0 && appear > 0.5) {
          c.strokeStyle = rgba(INK, 0.1 * appear); c.lineWidth = 1
          c.beginPath(); c.moveTo(x, y); c.lineTo(x + (hash(i * 3 + 6) - 0.5) * 32, y - 16 - hash(i * 5 + 7) * 18); c.stroke()
        }
      }
      c.fillStyle = rgba(INK, 0.5); c.font = '10px ui-monospace, monospace'
      c.fillText('UNRECORDED · 40', 14, h - 12)
    }

    function stream(c: CanvasRenderingContext2D, w: number, h: number, p: number) {
      c.clearRect(0, 0, w, h)
      const cx = w / 2, cy = h / 2, n = 52, swirl = p * Math.PI * 1.4
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + swirl * 0.25
        const outer = Math.min(w, h) * (0.40 + hash(i * 11 + 3) * 0.08)
        const rad = outer * (1 - p * 0.82) + (i % 5) * p * 2
        const x = cx + Math.cos(a + hash(i * 7) * 0.4) * rad
        const y = cy + Math.sin(a + hash(i * 13) * 0.4) * rad * 0.72
        const tint = i % 7 === 0 ? BRONZE : ACCENT
        c.fillStyle = rgba(tint, 0.22 + p * 0.5)
        c.beginPath(); c.arc(x, y, (1.3 + hash(i * 29) * 1.8) * (0.8 + p * 0.7), 0, Math.PI * 2); c.fill()
        if (p < 0.95) {
          c.strokeStyle = rgba(tint, 0.1 * (1 - p)); c.lineWidth = 1
          c.beginPath(); c.moveTo(x, y)
          c.lineTo(cx + Math.cos(a - 0.25) * (rad + 14), cy + Math.sin(a - 0.25) * (rad + 14) * 0.72); c.stroke()
        }
      }
      c.fillStyle = rgba(ACCENT, 0.1 + p * 0.16)
      c.beginPath(); c.arc(cx, cy, (5 + p * 10) * 2.2, 0, Math.PI * 2); c.fill()
      c.fillStyle = rgba(ACCENT, 0.55 + p * 0.4)
      c.beginPath(); c.arc(cx, cy, Math.max(2, 4 - p * 2), 0, Math.PI * 2); c.fill()
    }

    function bars(c: CanvasRenderingContext2D, w: number, h: number, p: number) {
      c.clearRect(0, 0, w, h)
      const n = 12, padX = 26, padY = 30
      const base = h - padY, maxH = h - padY - 30
      const gap = (w - padX * 2) / n, bw = gap * 0.56
      c.strokeStyle = rgba(INK, 0.25); c.lineWidth = 1
      c.beginPath(); c.moveTo(padX, base + 0.5); c.lineTo(w - padX, base + 0.5); c.stroke()
      c.strokeStyle = rgba(INK, 0.08)
      for (let g = 1; g <= 3; g++) {
        const gy = base - maxH * g / 3
        c.beginPath(); c.moveTo(padX, gy + 0.5); c.lineTo(w - padX, gy + 0.5); c.stroke()
      }
      for (let i = 0; i < n; i++) {
        const target = 0.24 + hash(i * 37 + 6) * 0.72
        const grow = Math.max(0, Math.min(1, (p - i / n * 0.45) * 2.4))
        const bh = target * maxH * grow
        const x = padX + gap * i + (gap - bw) / 2
        const peak = i === 5
        const g = c.createLinearGradient(0, base - bh, 0, base)
        g.addColorStop(0, rgba(peak ? BRONZE : ACCENT, peak ? 0.85 : 0.62))
        g.addColorStop(1, rgba(peak ? BRONZE : ACCENT, 0.12))
        c.fillStyle = g; c.fillRect(x, base - bh, bw, bh)
        c.fillStyle = rgba(INK, 0.45); c.font = '9px ui-monospace, monospace'
        c.fillText(String(i + 1).padStart(2, '0'), x + bw / 2 - 5, base + 14)
      }
      c.fillStyle = rgba(INK, 0.5); c.font = '10px ui-monospace, monospace'
      c.fillText('SPEND / 12 WEEKS', padX, 18)
    }

    const scenes = { scatter, stream, bars }
    const fn = scenes[kind]
    let played = false, raf = 0, ro: ResizeObserver | null = null

    function play() {
      if (played) return
      played = true
      const { c, w, h } = setup()
      if (reduced) { fn(c, w, h, 1); return }
      let start = 0
      const frame = (now: number) => {
        if (!start) start = now
        const t = Math.min(1, (now - start) / 1400)
        fn(c, w, h, 1 - Math.pow(1 - t, 3))
        if (t < 1) raf = requestAnimationFrame(frame)
      }
      raf = requestAnimationFrame(frame)
      ro = new ResizeObserver(() => {
        cancelAnimationFrame(raf)
        const s = setup()
        fn(s.c, s.w, s.h, 1)
      })
      ro.observe(cv!)
    }

    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { play(); io.disconnect() }
    }, { threshold: 0.25 })
    io.observe(cv)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro?.disconnect()
    }
  }, [kind])

  return <canvas className="lab-viz" ref={ref} aria-hidden="true" />
}
