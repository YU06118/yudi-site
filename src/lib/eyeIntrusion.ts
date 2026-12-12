const TAU = Math.PI * 2

export const intrusionEyeGeometry = { width: 1200, height: 700 } as const

export type RgbColor = readonly [number, number, number]

export type EyePalette = {
  ink: RgbColor
  bronze: RgbColor
  olive: RgbColor
  pupil: RgbColor
  ember: RgbColor
}

const CANVAS_WIDTH = intrusionEyeGeometry.width
const CANVAS_HEIGHT = intrusionEyeGeometry.height

const HALFTONE_CELL = 5
const HALFTONE_DOT_BASE = 2.62

const IRIS_CENTER_X = 960
const IRIS_CENTER_Y = 300
const IRIS_RADIUS = 185
const PUPIL_RADIUS_RATIO = 0.34
const LIMBAL_RING_INNER_RATIO = 0.84

const IRIS_TEXTURE_BASE = 0.52
const IRIS_TEXTURE_GAIN = 0.36
const SPILL_BASE_GAIN = 0.4
const SPILL_UPWARD_GAIN = 0.52
const SPILL_DECAY = 3.6

const LEFT_CUTOFF = 430
const LEFT_CUTOFF_SPAN = 170
const TOP_FADE_SPAN = 26
const BOTTOM_FADE_SPAN = 96

const UPPER_LID_CURVE = {
  start: { x: 682.5, y: 340.7 },
  controlA: { x: 747.3, y: 50 },
  controlB: { x: 1117.3, y: 60 },
  end: { x: 1246.8, y: 290 },
} as const

const LOWER_LID_CURVE = {
  start: { x: 682.5, y: 340.7 },
  controlA: { x: 900, y: 546 },
  controlB: { x: 1120, y: 520 },
  end: { x: 1210, y: 344 },
} as const

const HIGHLIGHT_CENTER = { x: 893, y: 224 }
const HIGHLIGHT_RADIUS_X = 34
const HIGHLIGHT_RADIUS_Y = 23
const HIGHLIGHT_TILT = -0.38

const UPPER_LID_STEPS = 300
const UPPER_LID_MAX_RADIUS = 4.1
const UPPER_LID_MAX_ALPHA = 0.82
const LOWER_LID_STEPS = 220
const LOWER_LID_MAX_RADIUS = 2.3
const LOWER_LID_MAX_ALPHA = 0.3

const EMBER_SPECKS = [
  { angle: -2.35, distance: 0.95, radius: 3.1, alpha: 0.5 },
  { angle: -2.05, distance: 1.06, radius: 2.4, alpha: 0.44 },
  { angle: -2.6, distance: 1.02, radius: 2.1, alpha: 0.4 },
  { angle: -1.82, distance: 1.08, radius: 1.9, alpha: 0.34 },
] as const

type LidCurve = {
  start: { x: number; y: number }
  controlA: { x: number; y: number }
  controlB: { x: number; y: number }
  end: { x: number; y: number }
}

type LidPaintOptions = {
  maxRadius: number
  maxAlpha: number
  steps: number
  color: RgbColor
}

function clamp01(value: number): number {
  if (value < 0) return 0
  if (value > 1) return 1
  return value
}

function smooth01(value: number): number {
  const clamped = clamp01(value)
  return clamped * clamped * (3 - 2 * clamped)
}

function stableNoise(first: number, second: number): number {
  let value = first * 374761393 + second * 668265263
  value = (value ^ (value >>> 13)) * 1274126177
  return ((value ^ (value >>> 16)) >>> 0) / 4294967295
}

function cubicPoint(curve: LidCurve, position: number): { x: number; y: number } {
  const inverse = 1 - position
  const weightStart = inverse * inverse * inverse
  const weightControlA = 3 * inverse * inverse * position
  const weightControlB = 3 * inverse * position * position
  const weightEnd = position * position * position
  return {
    x:
      weightStart * curve.start.x +
      weightControlA * curve.controlA.x +
      weightControlB * curve.controlB.x +
      weightEnd * curve.end.x,
    y:
      weightStart * curve.start.y +
      weightControlA * curve.controlA.y +
      weightControlB * curve.controlB.y +
      weightEnd * curve.end.y,
  }
}

function parseHexColor(raw: string): RgbColor | null {
  const text = raw.trim()
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text)
  if (!match) return null
  const digits = match[1]
  if (digits.length === 3) {
    const r = parseInt(digits[0], 16)
    const g = parseInt(digits[1], 16)
    const b = parseInt(digits[2], 16)
    return [r * 17, g * 17, b * 17]
  }
  return [
    parseInt(digits.slice(0, 2), 16),
    parseInt(digits.slice(2, 4), 16),
    parseInt(digits.slice(4, 6), 16),
  ]
}

export function readEyePalette(styles: CSSStyleDeclaration): EyePalette | null {
  const ink = parseHexColor(styles.getPropertyValue('--ink'))
  const bronze = parseHexColor(styles.getPropertyValue('--bronze'))
  const olive = parseHexColor(styles.getPropertyValue('--accent'))
  const pupil = parseHexColor(styles.getPropertyValue('--brand-ink'))
  const ember = parseHexColor(styles.getPropertyValue('--eye-ember'))
  if (!ink || !bronze || !olive || !pupil || !ember) return null
  return { ink, bronze, olive, pupil, ember }
}

type PassState = {
  irisX: number
  irisY: number
  pupilX: number
  pupilY: number
  pupilRadius: number
  fiberPhase: number
  ringPhase: number
  breath: number
}

export class EyeIntrusionRenderer {
  private readonly context: CanvasRenderingContext2D
  private readonly image: ImageData
  private readonly buffer: Uint8ClampedArray
  private readonly palette: EyePalette

  constructor(context: CanvasRenderingContext2D, palette: EyePalette) {
    this.context = context
    this.palette = palette
    this.image = context.createImageData(CANVAS_WIDTH, CANVAS_HEIGHT)
    this.buffer = this.image.data
  }

  render(time: number, gazeX: number, gazeY: number): void {
    this.buffer.fill(0)

    const driftX = 1.4 * Math.sin((TAU * time) / 8.1)
    const driftY = 1.1 * Math.sin((TAU * time) / 12.6 + 1.1)
    const irisX = IRIS_CENTER_X + driftX
    const irisY = IRIS_CENTER_Y + driftY
    const pupilRadius = IRIS_RADIUS * PUPIL_RADIUS_RATIO

    const state: PassState = {
      irisX,
      irisY,
      pupilX: irisX + gazeX,
      pupilY: irisY + gazeY,
      pupilRadius,
      fiberPhase: time * 0.4,
      ringPhase: time * 0.8,
      breath: 0.97 + 0.03 * Math.sin(time * 1.2),
    }

    this.paintHalftoneField(state)
    this.context.putImageData(this.image, 0, 0)

    this.paintPupil(state)
    this.paintLid(UPPER_LID_CURVE, {
      maxRadius: UPPER_LID_MAX_RADIUS,
      maxAlpha: UPPER_LID_MAX_ALPHA,
      steps: UPPER_LID_STEPS,
      color: this.palette.ink,
    })
    this.paintLid(LOWER_LID_CURVE, {
      maxRadius: LOWER_LID_MAX_RADIUS,
      maxAlpha: LOWER_LID_MAX_ALPHA,
      steps: LOWER_LID_STEPS,
      color: this.palette.ink,
    })
    this.eraseHighlight(state)
    this.paintEmberSpecks(state)
  }

  private paintHalftoneField(state: PassState): void {
    const columns = Math.ceil(CANVAS_WIDTH / HALFTONE_CELL)
    const rows = Math.ceil(CANVAS_HEIGHT / HALFTONE_CELL)

    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const seed = stableNoise(column, row)
        const x = column * HALFTONE_CELL + HALFTONE_CELL / 2 + (seed - 0.5) * 2.4
        const y = row * HALFTONE_CELL + HALFTONE_CELL / 2 + (stableNoise(row, column) - 0.5) * 2.1
        const shade = this.sampleField(x, y, state, seed)
        if (!shade) continue

        const radius = HALFTONE_DOT_BASE * Math.sqrt(shade.cover)
        const alpha = Math.min(0.7, 0.26 + shade.cover * 0.56) * state.breath
        if (alpha < 0.03) continue
        this.paintDisc(x, y, radius, shade.color, alpha)
      }
    }
  }

  private sampleField(
    x: number,
    y: number,
    state: PassState,
    seed: number,
  ): { cover: number; color: RgbColor } | null {
    const offsetX = x - state.irisX
    const offsetY = y - state.irisY
    const distance = Math.sqrt(offsetX * offsetX + offsetY * offsetY)
    const radiusRatio = distance / IRIS_RADIUS

    if (radiusRatio < PUPIL_RADIUS_RATIO) return null

    const leftFade = smooth01((x - LEFT_CUTOFF) / LEFT_CUTOFF_SPAN)
    if (leftFade <= 0) return null
    const topFade = smooth01(y / TOP_FADE_SPAN)
    const bottomFade = smooth01((CANVAS_HEIGHT - 8 - y) / BOTTOM_FADE_SPAN)
    const edgeFade = leftFade * topFade * bottomFade
    if (edgeFade <= 0) return null

    const angle = Math.atan2(offsetY, offsetX)
    const fiber = Math.sin(angle * 24 + 1.8 * Math.sin(angle * 7 + state.fiberPhase))
    const ring = Math.sin(radiusRatio * 30 - state.ringPhase)
    const texture = (0.5 + 0.5 * fiber) * (0.7 + 0.3 * (0.5 + 0.5 * ring))
    const grain = 0.5 + 0.5 * Math.sin(x * 0.052 + y * 0.087)

    if (radiusRatio < 1) {
      if (radiusRatio > LIMBAL_RING_INNER_RATIO) {
        const cover = (0.9 + 0.1 * texture) * edgeFade
        return { cover: clamp01(cover), color: seed < 0.82 ? this.palette.ink : this.palette.bronze }
      }
      const cover = (IRIS_TEXTURE_BASE + IRIS_TEXTURE_GAIN * texture) * edgeFade
      const color =
        seed < 0.36 ? this.palette.bronze : seed < 0.7 ? this.palette.olive : this.palette.ink
      return { cover: clamp01(cover), color }
    }

    const outward = radiusRatio - 1
    const upwardRatio = clamp01((state.irisY - y) / IRIS_RADIUS)
    const spillGain = SPILL_BASE_GAIN + SPILL_UPWARD_GAIN * upwardRatio
    const spill = spillGain * Math.exp(-outward * SPILL_DECAY) * (0.78 + 0.4 * grain)
    const cover = spill * edgeFade
    if (cover < 0.04) return null
    const color = seed < 0.5 ? this.palette.ink : seed < 0.78 ? this.palette.bronze : this.palette.olive
    return { cover: clamp01(cover), color }
  }

  private paintPupil(state: PassState): void {
    this.paintDisc(state.pupilX, state.pupilY, state.pupilRadius * 1.16, this.palette.pupil, 0.24)
    this.paintDisc(state.pupilX, state.pupilY, state.pupilRadius, this.palette.pupil, 0.94)
  }

  private paintLid(curve: LidCurve, options: LidPaintOptions): void {
    for (let step = 0; step <= options.steps; step += 1) {
      const position = step / options.steps
      const point = cubicPoint(curve, position)
      const taper = Math.pow(Math.sin(Math.PI * position), 0.55)
      const wobble = 1 + 0.14 * Math.sin(step * 2.17)
      const radius = (0.85 + options.maxRadius * taper) * wobble
      const alpha = options.maxAlpha * (0.34 + 0.66 * taper)
      if (alpha < 0.02) continue
      this.paintDisc(point.x, point.y, radius, options.color, alpha)
    }
  }

  private eraseHighlight(state: PassState): void {
    const originX = HIGHLIGHT_CENTER.x + (state.irisX - IRIS_CENTER_X) * 0.9
    const originY = HIGHLIGHT_CENTER.y + (state.irisY - IRIS_CENTER_Y) * 0.9
    const context = this.context
    context.save()
    context.globalCompositeOperation = 'destination-out'
    context.translate(originX, originY)
    context.rotate(HIGHLIGHT_TILT)
    const gradient = context.createRadialGradient(0, 0, 0, 0, 0, HIGHLIGHT_RADIUS_X)
    gradient.addColorStop(0, 'rgba(0, 0, 0, 1)')
    gradient.addColorStop(0.55, 'rgba(0, 0, 0, 0.92)')
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
    context.fillStyle = gradient
    context.beginPath()
    context.ellipse(0, 0, HIGHLIGHT_RADIUS_X, HIGHLIGHT_RADIUS_Y, 0, 0, TAU)
    context.fill()
    context.restore()
  }

  private paintEmberSpecks(state: PassState): void {
    for (const speck of EMBER_SPECKS) {
      const x = state.irisX + Math.cos(speck.angle) * IRIS_RADIUS * speck.distance
      const y = state.irisY + Math.sin(speck.angle) * IRIS_RADIUS * speck.distance
      this.paintDisc(x, y, speck.radius, this.palette.ember, speck.alpha)
    }
  }

  private paintDisc(
    centerX: number,
    centerY: number,
    radius: number,
    color: RgbColor,
    alpha: number,
  ): void {
    const context = this.context
    context.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`
    context.beginPath()
    context.arc(centerX, centerY, radius, 0, TAU)
    context.fill()
  }
}
