import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { BustPreview } from './BustPreview'

const HalftoneBust = lazy(() => import('./HalftoneBust'))

type Props = {
  src: string
  model: string
  alt: string
}

export default function BustStage({ src, model, alt }: Props) {
  const [ready, setReady] = useState(false)
  const [showPreview, setShowPreview] = useState(true)
  const fadeTimer = useRef<number>(0)

  useEffect(() => () => window.clearTimeout(fadeTimer.current), [])

  const onReady = useCallback(() => {
    setReady(true)
    window.clearTimeout(fadeTimer.current)
    fadeTimer.current = window.setTimeout(() => setShowPreview(false), 650)
  }, [])

  return (
    <div className="bust-stage">
      {showPreview && (
        <div className={`bust-stage__layer bust-stage__preview${ready ? ' is-hidden' : ''}`}>
          <BustPreview src={src} alt={alt} />
        </div>
      )}
      <div className={`bust-stage__layer bust-stage__3d${ready ? ' is-shown' : ''}`}>
        <Suspense fallback={null}>
          <HalftoneBust src={src} model={model} alt={alt} onReady={onReady} />
        </Suspense>
      </div>
    </div>
  )
}
