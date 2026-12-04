import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

type Props = {

  src: string

  model: string

  alt: string

  onReady?: () => void
}

const VERT = `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

const FRAG = `
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2  uMouse;
uniform float uRadius;
uniform float uProgress;
uniform float uTime;
uniform float uPitch;
uniform vec3  uInk;

float hash21(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
/* 复用上方无 sin 的 hash21：原先每像素 24 次 sin 是手机卡顿的主因 */
float vnoise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0;
  float a = 0.6;
  for (int i = 0; i < 2; i++){
    v += a * vnoise(p);
    p *= 2.07;
    a *= 0.5;
  }
  return v;
}

void main(){
  /* renderTarget 为线性缓冲，直接取亮度；边缘用 alpha 做遮罩 */
  vec4 tx = texture2D(uTex, vUv);
  float lRaw = dot(tx.rgb, vec3(0.2126, 0.7152, 0.0722));
  float l = clamp((lRaw - 0.12) * 1.7 + 0.24, 0.0, 1.0);
  l = pow(clamp((l - 0.16) / 0.72, 0.0, 1.0), 0.92);

  float m = smoothstep(0.30, 0.72, tx.a) * smoothstep(0.012, 0.07, lRaw);
  m *= smoothstep(0.0, 0.05, vUv.y) * (1.0 - smoothstep(0.95, 1.0, vUv.y));

  /* 光标镜头：只在半径影响区内算噪声；其余像素直接走 k=1，省掉整屏 fbm */
  float dd = distance(gl_FragCoord.xy, uMouse);
  float k = 1.0;
  if (uRadius > 0.5 && dd < uRadius * 1.9) {
    float r  = max(uRadius, 1.0);
    float n1 = fbm(gl_FragCoord.xy / r * 2.1 + vec2(uTime * 0.17, -uTime * 0.13));
    float n2 = fbm(gl_FragCoord.xy / r * 5.4 - vec2(uTime * 0.36, uTime * 0.27));
    float dp = dd + ((n1 - 0.5) * 0.62 + (n2 - 0.5) * 0.52) * uRadius;
    k = smoothstep(uRadius * 0.34, uRadius * 1.18, dp);
  }

  float val = l * m * uProgress;

  /* 15° 旋转网点 + 每格 0.11 抖动 */
  float ang = 0.2618;
  float s = sin(ang), c = cos(ang);
  vec2 fc = gl_FragCoord.xy;
  vec2 rp = vec2(fc.x * c - fc.y * s, fc.x * s + fc.y * c);
  vec2 cell = rp / uPitch;
  vec2 id   = floor(cell);
  vec2 jit  = (vec2(hash21(id), hash21(id + 7.13)) - 0.5) * 0.11;
  vec2 f = fract(cell) - 0.5 + jit;
  float d = length(f) * 2.0;

  float radius = sqrt(val) * (0.05 + 0.95 * k);
  float aa = 2.1 / uPitch;
  float dotMask = 1.0 - smoothstep(max(radius - aa, 0.0), radius + aa, d);

  float h = hash21(id);
  vec3 ink = uInk * (0.90 + 0.10 * h);
  gl_FragColor = vec4(ink, dotMask * m * mix(0.22, 1.0, k));
}
`

const SPIN_MS = 18000
const IDLE_FRAME_MS = 1000 / 24
const RT_SCALE = 0.7

export function HalftoneBust({ src, model, alt, onReady }: Props) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return

    const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const conn = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string }
    }).connection
    const networkStatic = Boolean(conn?.saveData) || /(^|-)(2g|3g)$/.test(conn?.effectiveType || '')
    let staticOnly = calmQuery.matches || networkStatic

    let disposed = false
    let renderer: THREE.WebGLRenderer | null = null
    let target: THREE.WebGLRenderTarget | null = null
    let quadGeo: THREE.PlaneGeometry | null = null
    let quadMat: THREE.ShaderMaterial | null = null
    let modelRoot: THREE.Group | null = null
    let booted = false
    let modelReady = false
    let live = false
    let raf = 0
    let inView = false
    let lastDraw = 0
    let spinAngle = 0

    const state = {
      dpr: 1,
      cssW: 0,
      cssH: 0,
      pitch: 6,
      lensR: 60,
      mx: -9999,
      my: -9999,
      tx: -9999,
      ty: -9999,
      hasPointer: false,
      lensOn: 0,
      elapsed: 0,
      last: 0,
      progress: 0,
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(28, 11 / 15, 0.1, 100)
    camera.position.set(0, 0, 5)
    const quadScene = new THREE.Scene()
    const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    scene.add(new THREE.AmbientLight(0xffffff, 0.62))
    const key = new THREE.DirectionalLight(0xfff4e6, 1.55)
    key.position.set(-2.4, 3.2, 4)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xdfe6f2, 0.5)
    fill.position.set(3, 0.4, 2.2)
    scene.add(fill)

    const setMode = (m: 'loading' | 'live' | 'static' | 'fail') => { stage.dataset.mode = m }

    function fail() {
      stop()
      setMode('fail')
    }

    function layout() {
      if (!renderer || !target || !quadMat) return
      const cw = stage!.clientWidth
      const ch = stage!.clientHeight
      if (!cw || !ch) return
      state.cssW = cw
      state.cssH = ch

      const maxDpr = cw < 640 ? 1.5 : 2
      state.dpr = Math.min(window.devicePixelRatio || 1, maxDpr)

      if (state.mx < -1000) {
        state.mx = Math.round(cw * state.dpr / 2)
        state.my = Math.round(ch * state.dpr / 2)
      }
      renderer.setPixelRatio(state.dpr)
      renderer.setSize(cw, ch, false)
      const w = Math.max(1, Math.floor(cw * state.dpr * RT_SCALE))
      const h = Math.max(1, Math.floor(ch * state.dpr * RT_SCALE))
      target.setSize(w, h)
      camera.aspect = cw / ch
      camera.updateProjectionMatrix()

      state.pitch = Math.max(3.5, Math.min(5.4, ch * 0.0058)) * state.dpr
      state.lensR = Math.max(42, Math.min(96, Math.min(cw, ch) * 0.11)) * state.dpr
    }

    function draw(now: number) {
      if (!renderer || !target || !quadMat || !modelReady) return
      const dt = state.last ? Math.min(0.05, Math.max(0.001, (now - state.last) / 1000)) : 0.016
      state.last = now
      state.elapsed += dt
      if (!staticOnly && state.progress < 1) state.progress = Math.min(1, state.progress + dt / 1.35)


      const kf = 1 - Math.exp(-dt / 0.012)
      state.mx += (state.tx - state.mx) * kf
      state.my += (state.ty - state.my) * kf
      const want = state.hasPointer ? 1 : 0
      state.lensOn += (want - state.lensOn) * (1 - Math.exp(-dt / 0.07))

      if (!staticOnly && modelRoot) {


        spinAngle -= (Math.PI * 2) * (dt * 1000 / SPIN_MS)
        modelRoot.rotation.y = spinAngle
      }


      renderer!.setRenderTarget(target)
      renderer!.clear()
      renderer!.render(scene, camera)
      renderer!.setRenderTarget(null)


      const u = quadMat.uniforms
      u.uMouse.value.set(state.mx, state.my)
      u.uRadius.value = state.lensR * state.lensOn
      u.uProgress.value = 1 - Math.pow(1 - state.progress, 3)
      u.uTime.value = state.elapsed
      u.uPitch.value = state.pitch
      renderer!.render(quadScene, quadCam)
    }

    function tick(now: number) {
      if (!live) return
      raf = requestAnimationFrame(tick)

      const interacting = state.hasPointer || state.lensOn > 0.01
      if (!interacting && now - lastDraw < IDLE_FRAME_MS) return
      lastDraw = now
      draw(now)
    }

    function start() {

      if (!inView || live || staticOnly || !modelReady) return
      live = true
      state.last = performance.now()
      lastDraw = 0
      raf = requestAnimationFrame(tick)
    }

    function stop() {
      live = false
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }

    function boot() {
      if (booted) { start(); return }
      booted = true

      try {
        renderer = new THREE.WebGLRenderer({
          canvas: canvas!,
          alpha: true,
          antialias: false,
          premultipliedAlpha: false,
          depth: true,
          stencil: false,
          powerPreference: 'high-performance',
        })
        renderer.setClearColor(0x000000, 0)
        renderer.autoClear = true
      } catch {
        fail()
        return
      }

      target = new THREE.WebGLRenderTarget(1, 1, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.UnsignedByteType,
        depthBuffer: true,
        stencilBuffer: false,
      })
      quadGeo = new THREE.PlaneGeometry(2, 2)
      quadMat = new THREE.ShaderMaterial({
        uniforms: {
          uTex: { value: target.texture },
          uMouse: { value: new THREE.Vector2(-9999, -9999) },
          uRadius: { value: 0 },
          uProgress: { value: 0 },
          uTime: { value: 0 },
          uPitch: { value: 6 },
          uInk: { value: new THREE.Vector3(0.953, 0.914, 0.847) },
        },
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      })
      quadScene.add(new THREE.Mesh(quadGeo, quadMat))

      layout()

      const loader = new GLTFLoader()


      loader.setMeshoptDecoder(MeshoptDecoder)
      loader.load(
        model,
        (gltf) => {
          if (disposed || !renderer) return
          const root = gltf.scene
          const box = new THREE.Box3().setFromObject(root)
          const center = box.getCenter(new THREE.Vector3())
          const size = box.getSize(new THREE.Vector3())
          const maxDim = Math.max(size.x, size.y, size.z) || 1
          const scale = 2.2 / maxDim

          root.scale.setScalar(scale)
          root.position.copy(center).multiplyScalar(-scale)
          root.traverse((obj) => {
            if (!(obj as THREE.Mesh).isMesh) return
            const mesh = obj as THREE.Mesh
            const previous = mesh.material as THREE.MeshStandardMaterial
            mesh.material = new THREE.MeshStandardMaterial({
              color: 0xe9e1d5,
              roughness: 0.94,
              metalness: 0,
              normalMap: previous?.normalMap ?? null,
              normalScale: new THREE.Vector2(0.55, 0.55),
              side: THREE.DoubleSide,
            })
          })
          modelRoot = new THREE.Group()
          modelRoot.add(root)
          scene.add(modelRoot)
          modelReady = true
          if (staticOnly) {
            state.progress = 1
            draw(performance.now())
            setMode('static')
          } else {
            state.last = 0
            setMode('live')
            start()
          }
          onReadyRef.current?.()
        },
        undefined,
        () => { if (!disposed) fail() },
      )
    }

    function onPointerMove(event: PointerEvent) {
      const rect = stage!.getBoundingClientRect()
      state.tx = (event.clientX - rect.left) * state.dpr
      state.ty = (rect.height - (event.clientY - rect.top)) * state.dpr
      state.hasPointer = true
      if (stage!.dataset.hover !== '1') stage!.dataset.hover = '1'
    }

    function onPointerLeave() {
      state.hasPointer = false
      if (stage!.dataset.hover !== '0') stage!.dataset.hover = '0'
    }

    const onVisibility = () => {
      if (document.hidden) stop()
      else if (inView) start()
    }

    const onCalmChange = (e: MediaQueryListEvent) => {
      staticOnly = e.matches || networkStatic
      if (staticOnly) {
        stop()
        stage!.dataset.hover = '0'
        if (modelReady) { draw(performance.now()); setMode('static') }
      } else if (inView && modelReady) {
        setMode('live')
        start()
      }
    }

    const onContextLost = (event: Event) => {
      event.preventDefault()
      fail()
    }

    const observer = new IntersectionObserver((entries) => {
      inView = entries.some((entry) => entry.isIntersecting)
      if (inView) start()
      else stop()
    }, { rootMargin: '200px 0px', threshold: 0 })

    const resizeObserver = new ResizeObserver(() => {
      if (!modelReady) return
      layout()
      if (staticOnly) draw(performance.now())
    })

    stage.addEventListener('pointermove', onPointerMove, { passive: true })
    stage.addEventListener('pointerleave', onPointerLeave)
    stage.addEventListener('pointercancel', onPointerLeave)
    canvas.addEventListener('webglcontextlost', onContextLost)
    document.addEventListener('visibilitychange', onVisibility)
    calmQuery.addEventListener('change', onCalmChange)
    observer.observe(stage)
    resizeObserver.observe(stage)

    boot()

    return () => {
      disposed = true
      stop()
      observer.disconnect()
      resizeObserver.disconnect()
      stage.removeEventListener('pointermove', onPointerMove)
      stage.removeEventListener('pointerleave', onPointerLeave)
      stage.removeEventListener('pointercancel', onPointerLeave)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      document.removeEventListener('visibilitychange', onVisibility)
      calmQuery.removeEventListener('change', onCalmChange)
      if (modelRoot) {
        modelRoot.traverse((obj) => {
          const mesh = obj as THREE.Mesh
          if (mesh.isMesh) {
            mesh.geometry?.dispose()
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
            mats.forEach((m) => m?.dispose())
          }
        })
      }
      quadGeo?.dispose()
      quadMat?.dispose()
      target?.dispose()
      renderer?.dispose()
    }
  }, [model])

  return (
    <div className="bust-plate" ref={stageRef} data-mode="loading" data-hover="0">
      <img className="bust-plate__still" src={src} alt={alt} width={1000} height={1333} loading="lazy" decoding="async" />
      <canvas className="bust-plate__canvas" ref={canvasRef} aria-hidden="true" />
      <span className="bust-plate__vignette" aria-hidden="true" />
    </div>
  )
}

export default HalftoneBust
