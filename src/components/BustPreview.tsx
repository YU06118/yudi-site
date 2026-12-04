import { useEffect, useRef } from 'react'
type Props = {

  src: string

  alt: string
}
const VERT = `
attribute vec2 position;
varying vec2 vUv;
void main(){
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`
const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2  uRes;
uniform vec2  uMouse;
uniform float uRadius;
uniform float uProgress;
uniform float uTime;
uniform float uRot;
uniform float uPitch;
uniform vec4  uSample;
uniform vec3  uInk;
float hash21(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float vnoise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
vec2 warp(vec2 uv, float rot){
  float R = 0.5;
  float x = (uv.x - 0.5) / R;
  x = clamp(x, -0.999, 0.999);
  float a = asin(x) + rot;
  return vec2(0.5 + sin(a) * R, uv.y);
}
float fbm(vec2 p){
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++){
    v += a * vnoise(p);
    p *= 2.07;
    a *= 0.5;
  }
  return v;
}
vec3 srgbToLinear(vec3 c){
  return mix(
    c / 12.92,
    pow((c + 0.055) / 1.055, vec3(2.4)),
    step(vec3(0.04045), c)
  );
}
void main(){
  vec2 buv = vUv;
  vec2 wuv = warp(buv, uRot);
  wuv = uSample.xy + wuv * uSample.zw;
  vec4 tx = texture2D(uTex, clamp(wuv, vec2(0.0), vec2(1.0)));
  /* 照度：先留原值给“去底”用，再按参考站的曲线提对比 */
  float lRaw = dot(srgbToLinear(tx.rgb), vec3(0.2126, 0.7152, 0.0722));
  float l = clamp((lRaw - 0.44) * 1.85 + 0.46, 0.0, 1.0);
  l = pow(clamp((l - 0.20) / 0.62, 0.0, 1.0), 0.94);
  /* 透明底素材用 alpha；无 alpha 的黑底照片用亮度下限，避免整块黑底浮出网点灰雾 */
  float m = smoothstep(0.34, 0.72, tx.a) * smoothstep(0.015, 0.085, lRaw);
  m *= smoothstep(0.0, 0.05, buv.y) * (1.0 - smoothstep(0.95, 1.0, buv.y));
  /* 光标镜头：距离上叠两层 fbm 噪声，半径内网点缩小、变淡 */
  float dd = distance(gl_FragCoord.xy, uMouse);
  float r  = max(uRadius, 1.0);
  float n1 = fbm(gl_FragCoord.xy / r * 2.1 + vec2(uTime * 0.17, -uTime * 0.13));
  float n2 = fbm(gl_FragCoord.xy / r * 5.4 - vec2(uTime * 0.36, uTime * 0.27));
  float dp = dd + ((n1 - 0.5) * 0.62 + (n2 - 0.5) * 0.52) * uRadius;
  float k = smoothstep(uRadius * 0.34, uRadius * 1.18, dp);
  float val = l * m * uProgress;
  /* 15° 旋转网点 + 每格 0.11 抖动，避免机械网格 */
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
const UNIFORM_NAMES = [
  'uTex', 'uRes', 'uMouse', 'uRadius', 'uProgress', 'uTime', 'uRot', 'uPitch', 'uSample', 'uInk',
] as const
function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('无法创建 shader')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) || 'shader 编译失败')
  }
  return shader
}
export function BustPreview({ src, alt }: Props) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return
    const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const conn = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string }
    }).connection

    const staticOnly = calmQuery.matches ||
      Boolean(conn?.saveData) || /(^|-)(2g|3g)$/.test(conn?.effectiveType || '')
    let disposed = false
    let gl: WebGLRenderingContext | null = null
    let program: WebGLProgram | null = null
    let texture: WebGLTexture | null = null
    let booted = false
    let texReady = false
    let live = false
    let raf = 0
    let inView = false
    let imageAspect = 0.75
    let uniforms: Partial<Record<(typeof UNIFORM_NAMES)[number], WebGLUniformLocation | null>> = {}
    const state = {
      dpr: 1,
      cssW: 0,
      cssH: 0,
      pitch: 6,
      lensR: 60,
      sample: [0, 0, 1, 1] as number[],
      progress: 1,
      elapsed: 0,
      last: 0,
      tx: -9999,
      ty: -9999,
      mx: -9999,
      my: 0,
      hasPointer: false,
      lensOn: 0,
    }
    const setMode = (m: 'loading' | 'live' | 'static' | 'fail') => {
      stage.dataset.mode = m
    }
    function fail() {
      stop()
      setMode('fail')
    }
    function layout() {
      if (!gl) return
      const cw = stage!.clientWidth
      const ch = stage!.clientHeight
      if (!cw || !ch) return
      state.cssW = cw
      state.cssH = ch
      state.dpr = Math.min(window.devicePixelRatio || 1, 2)

      if (state.mx < -1000) {
        state.mx = canvas!.width / 2
        state.my = canvas!.height / 2
      }
      const bw = Math.max(1, Math.floor(cw * state.dpr))
      const bh = Math.max(1, Math.floor(ch * state.dpr))
      if (canvas!.width !== bw || canvas!.height !== bh) {
        canvas!.width = bw
        canvas!.height = bh
      }
      gl.viewport(0, 0, bw, bh)

      state.pitch = Math.max(3.5, Math.min(5.4, ch * 0.0058)) * state.dpr

      state.lensR = Math.max(42, Math.min(96, Math.min(cw, ch) * 0.11)) * state.dpr

      const ar = cw / ch
      if (imageAspect > ar) {
        const w = ar / imageAspect
        state.sample = [(1 - w) / 2, 0, w, 1]
      } else {
        const h = imageAspect / ar
        state.sample = [0, (1 - h) / 2, 1, h]
      }
    }
    function draw(now: number) {
      if (!gl || !program || !texReady) return
      const dt = state.last ? Math.min(0.05, Math.max(0.001, (now - state.last) / 1000)) : 0.016
      state.last = now
      state.elapsed += dt
      const eased = 1 - Math.pow(1 - state.progress, 3)

      const kf = 1 - Math.exp(-dt / 0.03)
      state.mx += (state.tx - state.mx) * kf
      state.my += (state.ty - state.my) * kf
      const target = state.hasPointer ? 1 : 0
      state.lensOn += (target - state.lensOn) * (1 - Math.exp(-dt / 0.12))
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uniforms.uRes ?? null, canvas!.width, canvas!.height)
      gl.uniform2f(uniforms.uMouse ?? null, state.mx, state.my)
      gl.uniform1f(uniforms.uRadius ?? null, state.lensR * state.lensOn)
      gl.uniform1f(uniforms.uProgress ?? null, eased)
      gl.uniform1f(uniforms.uTime ?? null, state.elapsed)

      gl.uniform1f(uniforms.uRot ?? null, 0.0)
      gl.uniform1f(uniforms.uPitch ?? null, state.pitch)
      gl.uniform4fv(uniforms.uSample ?? null, state.sample)
      gl.uniform3f(uniforms.uInk ?? null, 0.953, 0.914, 0.847)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    function tick(now: number) {
      if (!live) return
      draw(now)
      raf = requestAnimationFrame(tick)
    }
    function start() {
      if (live || staticOnly || !texReady) return
      live = true
      state.last = performance.now()
      raf = requestAnimationFrame(tick)
    }
    function stop() {
      live = false
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }
    function upload(image: HTMLImageElement) {
      if (!gl) return
      texture = gl.createTexture()
      if (!texture) throw new Error('无法创建纹理')
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      gl.uniform1i(uniforms.uTex ?? null, 0)
      texReady = true
    }
    function boot() {
      if (booted) {
        start()
        return
      }
      booted = true
      try {
        gl = canvas!.getContext('webgl', {
          alpha: true,
          antialias: false,
          premultipliedAlpha: false,
          depth: false,
          stencil: false,
          powerPreference: 'high-performance',
        })
      } catch {
        gl = null
      }
      if (!gl) {
        fail()
        return
      }
      try {
        program = gl.createProgram()
        if (!program) throw new Error('无法创建 program')
        gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT))
        gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG))
        gl.linkProgram(program)
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('program 链接失败')
      } catch {
        fail()
        return
      }
      if (!program) {
        fail()
        return
      }
      gl.useProgram(program)
      for (const name of UNIFORM_NAMES) {
        uniforms[name] = gl.getUniformLocation(program, name)
      }
      const buffer = gl.createBuffer()
      if (!buffer) {
        fail()
        return
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
      const posLoc = gl.getAttribLocation(program, 'position')
      gl.enableVertexAttribArray(posLoc)
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)
      gl.enable(gl.BLEND)
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.clearColor(0, 0, 0, 0)
      const image = new Image()
      image.decoding = 'async'
      image.onload = () => {
        if (disposed || !gl) return
        imageAspect = image.naturalWidth / image.naturalHeight
        try {
          upload(image)
        } catch {
          fail()
          return
        }
        layout()
        if (staticOnly) {
          state.progress = 1
          draw(performance.now())
          setMode('static')
        } else {
          state.last = 0
          setMode('live')
          start()
        }
      }
      image.onerror = () => {
        if (!disposed) fail()
      }
      image.src = src
    }
    function onPointerMove(event: PointerEvent) {

      const rect = stage!.getBoundingClientRect()
      state.tx = (event.clientX - rect.left) * state.dpr
      state.ty = (rect.height - (event.clientY - rect.top)) * state.dpr
      state.hasPointer = true
      stage!.dataset.hover = '1'
    }
    function onPointerLeave() {
      state.hasPointer = false
      stage!.dataset.hover = '0'
    }
    const onVisibility = () => {
      if (document.hidden) stop()
      else if (inView) start()
    }
    const onContextLost = (event: Event) => {
      event.preventDefault()
      fail()
    }
    const observer = new IntersectionObserver((entries) => {
      inView = entries.some((entry) => entry.isIntersecting)
      if (inView) {
        boot()
        start()
      } else {
        stop()
      }
    }, { rootMargin: '200px 0px', threshold: 0 })
    const resizeObserver = new ResizeObserver(() => {
      if (!texReady) return
      layout()
      if (staticOnly) {
        state.progress = 1
        draw(performance.now())
      }
    })
    stage.addEventListener('pointermove', onPointerMove, { passive: true })
    stage.addEventListener('pointerleave', onPointerLeave)
    stage.addEventListener('pointercancel', onPointerLeave)
    canvas.addEventListener('webglcontextlost', onContextLost)
    document.addEventListener('visibilitychange', onVisibility)
    observer.observe(stage)
    resizeObserver.observe(stage)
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
      if (gl) {
        if (texture) gl.deleteTexture(texture)
        if (program) gl.deleteProgram(program)
      }
    }
  }, [src])
  return (
    <div className="bust-plate" ref={stageRef} data-mode="loading" data-hover="0">
      <img className="bust-plate__still" src={src} alt={alt} width={1000} height={1333} loading="lazy" decoding="async" />
      <canvas className="bust-plate__canvas" ref={canvasRef} aria-hidden="true" />
      <span className="bust-plate__vignette" aria-hidden="true" />
    </div>
  )
}

export default BustPreview
