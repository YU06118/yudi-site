import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

type Box = { x: number; y: number; w: number; h: number }
type Point = { x: number; y: number }

const STEP = 12

export function DrawSquare() {
  const stageRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<Box | null>(null)
  const [drawing, setDrawing] = useState(false)
  const start = useRef<Point | null>(null)
  const [kbAnchor, setKbAnchor] = useState<Point | null>(null)
  const [kbCursor, setKbCursor] = useState<Point>({ x: 90, y: 70 })
  const [kbDone, setKbDone] = useState(false)

  const local = (e: PointerEvent) => {
    const r = stageRef.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const down = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      const p = local(e)
      start.current = p
      setBox({ x: p.x, y: p.y, w: 0, h: 0 })
      setDrawing(true)
      setKbAnchor(null)
      setKbDone(false)
      stage.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!drawing || !start.current) return
      const p = local(e)
      const s = start.current
      setBox({
        x: Math.min(s.x, p.x),
        y: Math.min(s.y, p.y),
        w: Math.abs(p.x - s.x),
        h: Math.abs(p.y - s.y),
      })
    }
    const up = () => { setDrawing(false); start.current = null }

    stage.addEventListener('pointerdown', down)
    stage.addEventListener('pointermove', move)
    stage.addEventListener('pointerup', up)
    stage.addEventListener('pointercancel', up)
    return () => {
      stage.removeEventListener('pointerdown', down)
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('pointerup', up)
      stage.removeEventListener('pointercancel', up)
    }
  }, [drawing])

  const clamp = (p: Point): Point => {
    const r = stageRef.current?.getBoundingClientRect()
    if (!r) return p
    return {
      x: Math.max(0, Math.min(p.x, r.width - 2)),
      y: Math.max(0, Math.min(p.y, r.height - 2)),
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const arrows: Record<string, Point> = {
      ArrowLeft: { x: -STEP, y: 0 },
      ArrowRight: { x: STEP, y: 0 },
      ArrowUp: { x: 0, y: -STEP },
      ArrowDown: { x: 0, y: STEP },
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      setBox(null)
      setKbAnchor(null)
      setKbDone(false)
      return
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (kbDone) {
        setBox(null)
        setKbAnchor(null)
        setKbDone(false)
        return
      }
      if (!kbAnchor) {
        const p = clamp(kbCursor)
        setKbAnchor(p)
        setBox({ x: p.x, y: p.y, w: 0, h: 0 })
      } else {
        setKbDone(true)
      }
      return
    }
    const d = arrows[e.key]
    if (!d) return
    e.preventDefault()
    if (kbDone) return
    const next = clamp({ x: kbCursor.x + d.x, y: kbCursor.y + d.y })
    setKbCursor(next)
    if (kbAnchor) {
      setBox({
        x: Math.min(kbAnchor.x, next.x),
        y: Math.min(kbAnchor.y, next.y),
        w: Math.abs(next.x - kbAnchor.x),
        h: Math.abs(next.y - kbAnchor.y),
      })
    }
  }

  const square = box && box.w > 8 && box.h > 8
  const side = box ? Math.min(box.w, box.h) : 0
  const hint = kbAnchor
    ? kbDone ? '回车重画 · Esc 清空' : '方向键调整 · 回车完成 · Esc 清空'
    : '按住拖动，或聚焦后回车、方向键画方框'

  return (
    <div className="draw-square">
      <div
        className="draw-square__stage"
        ref={stageRef}
        role="button"
        tabIndex={0}
        aria-label="画一个方框。按回车开始，用方向键调整大小，再按回车完成，Esc 清空。"
        onKeyDown={onKeyDown}
      >
        {box && (
          <div
            className={`draw-square__box${square ? ' is-valid' : ''}`}
            style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
            aria-hidden="true"
          />
        )}
        {!box && <span className="draw-square__hint mono">在这里画一个方框</span>}
      </div>
      <p className="draw-square__caption mono" role="status">
        {square ? `方框 ${Math.round(side)} × ${Math.round(side)} · 右上角留口` : hint}
      </p>
    </div>
  )
}
