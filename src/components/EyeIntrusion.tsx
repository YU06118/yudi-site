import { useEffect, useRef, useState } from 'react'
import { EyeIntrusionRenderer, intrusionEyeGeometry, readEyePalette } from '../lib/eyeIntrusion'
import '../styles/eye-intrusion.css'

/** 瞳孔跟随光标的位移上限（CSS 像素），超出会削弱「对视」的克制感。 */
const MAX_FOLLOW_CSS_PX = 6

type Props = {
  className?: string
}

/**
 * 关于页的「眼睛入侵」图层。
 * 纯装饰：外层容器 aria-hidden，画布不参与无障碍树。
 * 所有 class 以 eye-intrusion 前缀独立命名，避开 3D 胸像的 .bust-stage。
 */
export function EyeIntrusion({ className = '' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      setFailed(true)
      return
    }

    const palette = readEyePalette(getComputedStyle(canvas))
    if (!palette) {
      setFailed(true)
      return
    }

    let renderer: EyeIntrusionRenderer
    try {
      renderer = new EyeIntrusionRenderer(ctx, palette)
    } catch {
      setFailed(true)
      return
    }

    const canvasPerCssPx = () => {
      const rect = canvas.getBoundingClientRect()
      return rect.width > 0 ? intrusionEyeGeometry.width / rect.width : 1
    }

    const draw = (time: number, offsetX: number, offsetY: number) => {
      const ratio = canvasPerCssPx()
      renderer.render(time, offsetX * ratio, offsetY * ratio)
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      draw(0, 0, 0)
      setReady(true)
      return
    }

    let frame = 0
    let visible = true
    let started = 0
    let lastDrawn = 0
    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let announced = false

    const tick = (timestamp: number) => {
      frame = window.requestAnimationFrame(tick)
      if (!visible) return
      if (!started) started = timestamp
      if (timestamp - lastDrawn < 1000 / 30) return
      lastDrawn = timestamp
      currentX += (targetX - currentX) * 0.12
      currentY += (targetY - currentY) * 0.12
      draw(
        (timestamp - started) / 1000,
        currentX * MAX_FOLLOW_CSS_PX,
        currentY * MAX_FOLLOW_CSS_PX,
      )
      if (!announced) { announced = true; setReady(true) }
    }

    const onPointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1
      const ny = (event.clientY / window.innerHeight) * 2 - 1
      targetX = Math.max(-1, Math.min(1, nx))
      targetY = Math.max(-1, Math.min(1, ny))
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible = entry.isIntersecting
      },
      { threshold: 0 },
    )
    observer.observe(canvas)

    const finePointer = window.matchMedia('(pointer: fine)').matches
    if (finePointer) window.addEventListener('pointermove', onPointerMove, { passive: true })

    frame = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      if (finePointer) window.removeEventListener('pointermove', onPointerMove)
    }
  }, [])

  return (
    <div className={`eye-intrusion${className ? ` ${className}` : ''}`} aria-hidden="true" data-ready={ready ? 'ready' : 'loading'}>
      <div className="eye-intrusion__inner">
        <canvas
          ref={canvasRef}
          className="eye-intrusion__canvas"
          width={intrusionEyeGeometry.width}
          height={intrusionEyeGeometry.height}
          data-failed={failed ? 'true' : 'false'}
        />
      </div>
    </div>
  )
}

export default EyeIntrusion
