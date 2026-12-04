import { useEffect, useRef } from 'react'

export function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const styles = getComputedStyle(document.documentElement)
    const css = (name: string, fallback: string) => (styles.getPropertyValue(name).trim() || fallback)
    const rgb = (hex: string): [number, number, number] => {
      const s = hex.replace('#', '')
      return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]
    }
    const colors = {
      ink: rgb(css('--ink', '#443235')),
      accent: rgb(css('--accent', '#496631')),
      bronze: rgb(css('--bronze', '#9C8464')),
    }
    const rgba = (c: 'ink' | 'accent' | 'bronze', a: number) =>
      `rgba(${colors[c][0]},${colors[c][1]},${colors[c][2]},${a})`

    let W = 0, H = 0
    let particles: { bx: number; by: number; x: number; y: number; r: number; kind: 'ink' | 'accent' | 'bronze'; seed: number; drift: number }[] = []
    let raf = 0, last = 0, lastDraw = 0
    let visible = true
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, on: false }
    let pulse: { x: number; y: number; t: number } | null = null
    const FRAME = 1000 / 60
    const IDLE = 1000 / 24

    function hash(n: number) {
      n = (n << 13) ^ n
      return ((n * (n * n * 60493 + 19990303) + 1376312589) & 0x7fffffff) / 0x7fffffff
    }

    function make() {
      const target = Math.max(28, Math.min(72, Math.floor((W * H) / 7000)))
      particles = []
      for (let i = 0; i < target; i++) {
        const bx = 0.06 * W + hash(i * 7 + 1) * 0.88 * W
        const by = 0.10 * H + hash(i * 13 + 9) * 0.80 * H
        particles.push({
          bx, by, x: bx, y: by,
          r: 1.1 + hash(i * 29 + 3) * 1.9,
          kind: hash(i * 17 + 5) > 0.86 ? 'accent' : (hash(i * 31 + 11) > 0.94 ? 'bronze' : 'ink'),
          seed: hash(i * 41 + 7) * 100,
          drift: 0.35 + hash(i * 53 + 2) * 0.9,
        })
      }
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      W = Math.max(1, Math.round(rect.width))
      H = Math.max(1, Math.round(rect.height))
      canvas!.width = Math.round(W * dpr)
      canvas!.height = Math.round(H * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      make()
      if (reduced) draw(0)
    }

    function draw(now: number) {
      ctx!.clearRect(0, 0, W, H)
      pointer.x += (pointer.tx - pointer.x) * 0.18
      pointer.y += (pointer.ty - pointer.y) * 0.18
      const R = Math.min(W, H) * 0.32
      const R2 = R * R

      for (const p of particles) {
        let tx = p.bx, ty = p.by
        if (!reduced) {
          const ph = (now * 0.00006 * p.drift + p.seed) % 2
          const tri = ph < 1 ? ph : 2 - ph
          tx += (tri - 0.5) * 18 * p.drift
          ty += ((p.seed % 7) / 7 - 0.5) * 12
        }
        if (pointer.on || pulse) {
          const dx = pointer.x - tx, dy = pointer.y - ty
          const d2 = dx * dx + dy * dy
          if (d2 < R2) {
            const f = 1 - Math.sqrt(d2) / R
            const pull = f * f * (pointer.on ? 0.36 : 0.18)
            tx += dx * pull; ty += dy * pull
          }
          if (pulse) {
            const pdx = pulse.x - tx, pdy = pulse.y - ty
            const pd = Math.sqrt(pdx * pdx + pdy * pdy) || 1
            const band = Math.abs(pd - pulse.t * 300)
            if (band < 26) {
              const wave = 40 * (1 - Math.min(1, pulse.t / 0.75))
              tx += (pdx / pd) * wave * 0.5
              ty += (pdy / pd) * wave * 0.5
            }
          }
        }
        p.x += (tx - p.x) * (reduced ? 1 : 0.12)
        p.y += (ty - p.y) * (reduced ? 1 : 0.12)
      }

      ctx!.lineWidth = 1
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i]
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j]
          const dx = a.x - b.x, dy = a.y - b.y
          const d2 = dx * dx + dy * dy
          if (d2 > 9000) continue
          const near = pointer.on &&
            ((pointer.x - a.x) ** 2 + (pointer.y - a.y) ** 2 < R2 ||
             (pointer.x - b.x) ** 2 + (pointer.y - b.y) ** 2 < R2)
          const alpha = (1 - d2 / 9000) * (near ? 0.22 : 0.09)
          ctx!.strokeStyle = rgba(a.kind === 'ink' ? 'ink' : 'accent', alpha)
          ctx!.beginPath(); ctx!.moveTo(a.x, a.y); ctx!.lineTo(b.x, b.y); ctx!.stroke()
        }
      }
      for (const p of particles) {
        let near = 0
        if (pointer.on) {
          const dx = pointer.x - p.x, dy = pointer.y - p.y
          near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / R)
        }
        const r = p.r * (1 + near * 0.9)
        ctx!.fillStyle = rgba(p.kind, 0.46 + near * 0.5)
        ctx!.beginPath(); ctx!.arc(p.x, p.y, r, 0, Math.PI * 2); ctx!.fill()
      }
    }

    function tick(now: number) {
      if (!visible) return
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000 || 0)
      last = now
      if (pulse) { pulse.t += dt; if (pulse.t > 0.85) pulse = null }
      const interval = !pointer.on && !pulse ? IDLE : FRAME
      if (now - lastDraw < interval) return
      lastDraw = now
      draw(now)
    }
    const start = () => { if (!raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(tick) } }
    const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0 } }
    const toLocal = (e: PointerEvent) => {
      const rect = canvas!.getBoundingClientRect()
      pointer.tx = e.clientX - rect.left; pointer.ty = e.clientY - rect.top
      if (!pointer.on) { pointer.x = pointer.tx; pointer.y = pointer.ty }
      pointer.on = true
    }
    const onDown = (e: PointerEvent) => { toLocal(e); pulse = { x: pointer.tx, y: pointer.ty, t: 0 } }
    const onLeave = () => { pointer.on = false; pointer.tx = -9999; pointer.ty = -9999 }
    const onVis = () => { if (document.hidden) { visible = false; stop() } else { visible = true; start() } }

    canvas.addEventListener('pointermove', toLocal, { passive: true })
    canvas.addEventListener('pointerdown', onDown, { passive: true })
    canvas.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', onVis)
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting ? start() : stop()), { threshold: 0 })
    io.observe(canvas)

    resize()
    if (reduced) { draw(0) } else { start() }

    return () => {
      stop()
      io.disconnect()
      canvas.removeEventListener('pointermove', toLocal)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return <canvas className="lab-particle" ref={canvasRef} aria-hidden="true" />
}
