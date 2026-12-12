import { useEffect, useRef, useState } from 'react'
import { asciiEyeGeometry, loadAsciiEyeRenderer, type AsciiEyeRenderer } from '../lib/asciiEye'

type Props = {
  className?: string
  variant?: 'plate' | 'corner'
}

export function AsciiEye({ className, variant = 'plate' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const variantRef = useRef<Props['variant']>(variant)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')

  useEffect(() => {
    variantRef.current = variant
  }, [variant])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) {
      setStatus('failed')
      return
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let renderer: AsciiEyeRenderer | null = null
    let frameHandle = 0
    let disposed = false
    let startedAt = -1
    let pausedAt = 0
    let gazeX = 0
    let gazeY = 0
    let targetX = 0
    let targetY = 0

    const draw = (timestamp: number) => {
      if (disposed || !renderer) return
      if (startedAt < 0) startedAt = timestamp
      const elapsed = (timestamp - startedAt) / 1000
      gazeX += (targetX - gazeX) * asciiEyeGeometry.gazeSmoothing
      gazeY += (targetY - gazeY) * asciiEyeGeometry.gazeSmoothing
      context.putImageData(renderer.render(elapsed, gazeX, gazeY), 0, 0)
      frameHandle = window.requestAnimationFrame(draw)
    }

    const start = () => {
      if (disposed || !renderer || frameHandle !== 0) return
      if (pausedAt > 0 && startedAt >= 0) startedAt += performance.now() - pausedAt
      pausedAt = 0
      frameHandle = window.requestAnimationFrame(draw)
    }

    const stop = () => {
      if (frameHandle !== 0) {
        window.cancelAnimationFrame(frameHandle)
        frameHandle = 0
      }
      pausedAt = performance.now()
    }

    const trackPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const usesViewportSpan = variantRef.current === 'corner'
      const spanX = usesViewportSpan ? window.innerWidth / 2 : rect.width / 2
      const spanY = usesViewportSpan ? window.innerHeight / 2 : rect.height / 2
      if (spanX === 0 || spanY === 0) return
      const relativeX = (event.clientX - (rect.left + rect.width / 2)) / spanX
      const relativeY = (event.clientY - (rect.top + rect.height / 2)) / spanY
      targetX = Math.max(-1, Math.min(1, relativeX))
      targetY = Math.max(-1, Math.min(1, relativeY))
    }

    const renderStill = () => {
      if (!renderer) return
      context.putImageData(renderer.render(0, 0, 0), 0, 0)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (reduceMotion) return
        const inView = entries.every((entry) => entry.isIntersecting)
        if (inView) start()
        else stop()
      },
      { threshold: 0 },
    )
    observer.observe(canvas)
    window.addEventListener('pointermove', trackPointer, { passive: true })

    loadAsciiEyeRenderer(import.meta.env.BASE_URL)
      .then((loaded) => {
        if (disposed) return
        renderer = loaded
        setStatus('ready')
        if (reduceMotion) renderStill()
        else start()
      })
      .catch(() => {
        if (disposed) return
        setStatus('failed')
      })

    return () => {
      disposed = true
      observer.disconnect()
      window.removeEventListener('pointermove', trackPointer)
      if (frameHandle !== 0) window.cancelAnimationFrame(frameHandle)
      renderer = null
    }
  }, [])

  const rootClass = ['ascii-eye', variant === 'corner' ? 'ascii-eye--corner' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={rootClass} data-status={status}>
      <canvas
        ref={canvasRef}
        className="ascii-eye__canvas"
        width={asciiEyeGeometry.width}
        height={asciiEyeGeometry.height}
        role="img"
        aria-label="字符拼成的一只眼睛，贴在页面右上角，瞳孔随鼠标移动，每隔几秒横向错位一次"
      />
      {status === 'failed' && <p className="ascii-eye__notice">图版没能载入，稍后刷新再试。</p>}
    </div>
  )
}
