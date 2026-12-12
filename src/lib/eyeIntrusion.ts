/**
 * 关于页眼睛入侵效果 · 半调网点渲染器（v5.4 · 叠字修正版）
 *
 * 与 asciiEye.ts（图版内 ASCII 眼睛）完全独立：本渲染器不铺任何底色，
 * 只在纸色页面上落下墨色 / 古铜 / 橄榄绿网点，瞳孔是唯一的黑色焦点，
 * 红色只作为极小面积的高光点缀。
 *
 * 坐标口径：一律以 1200×640 的画布为单位。虹膜锚点 (IRIS_CX, IRIS_CY) 对准
 * 正文首字「我」的字形中心，虹膜上方的墨云（spill）弥散到报头与
 * 「09 / About」编号、「关于与联系」标题字形上，形成真正的叠字入侵。
 */

const TAU = Math.PI * 2

export const intrusionEyeGeometry = { width: 1200, height: 640 } as const

const W = intrusionEyeGeometry.width
const H = intrusionEyeGeometry.height

/** 网点栅格：横向 6px、纵向 8px，粒度和站内半调图版的网点接近。 */
const CELL_W = 6
const CELL_H = 8

/** 虹膜锚点：与正文首字「我」的字形中心对齐（由 DOM 实测映射到画布单位）。 */
const IRIS_CX = 239
const IRIS_CY = 350
const IRIS_R = 145
const PUPIL_RATIO = 0.15

/** 默认视线：瞳孔正对「我」，跟随光标时只在其附近微移。 */
const GAZE_BASE_X = 0
const GAZE_BASE_Y = 0

const LIMBAL_INNER = 0.80

/** 虹膜上方墨云：竖向衰减尺度 / 横向扩散尺度 / 强度 / 衰减指数。 */
const SPILL_UP = 320
const SPILL_X = 840
const SPILL_GAIN = 1.02
const SPILL_POWER = 1.7

const BLEED_GAIN = 0.13
const BLEED_DECAY = 3

const DOT_BASE = 2.92
const PUPIL_DOT_BASE = 3.05

const INK: readonly [number, number, number] = [68, 50, 53]
const BRONZE: readonly [number, number, number] = [156, 132, 100]
const OLIVE: readonly [number, number, number] = [73, 102, 49]
const PUPIL: readonly [number, number, number] = [21, 16, 15]
const EMBER: readonly [number, number, number] = [168, 58, 40]

const GHOST_OFFSET_X = 22
const GHOST_OFFSET_Y = -12
const GHOST_STRENGTH = 0.17

function clamp01(value: number): number {
  if (value < 0) return 0
  if (value > 1) return 1
  return value
}

function smooth01(value: number): number {
  const v = clamp01(value)
  return v * v * (3 - 2 * v)
}

/** 稳定的哈希噪声，保证同一格网点每帧位置一致（不抖成噪点）。 */
function hash(col: number, row: number): number {
  let h = col * 374761393 + row * 668265263
  h = (h ^ (h >>> 13)) * 1274126177
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

type PassState = {
  fiberPhase: number
  ringPhase: number
  breath: number
  scanCenter: number
  irisX: number
  irisY: number
  pupilX: number
  pupilY: number
  pupilR: number
}

export class EyeIntrusionRenderer {
  private readonly ctx: CanvasRenderingContext2D
  private readonly image: ImageData
  private readonly buf: Uint8ClampedArray

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx
    this.image = ctx.createImageData(W, H)
    this.buf = this.image.data
  }

  /**
   * @param time 秒
   * @param gazeX 瞳孔跟随位移（画布像素，已由组件换算并限制在 6 CSS px 之内）
   * @param gazeY 同上
   */
  render(time: number, gazeX: number, gazeY: number): void {
    this.buf.fill(0)

    const fiberPhase = time * 0.45
    const ringPhase = time * 0.9
    const driftX = 1.6 * Math.sin((TAU * time) / 7.3)
    const driftY = 1.2 * Math.sin((TAU * time) / 11.6 + 1.1)
    const breath = 0.96 + 0.04 * Math.sin(time * 1.3)
    const scanCenter = ((time * 120) % (W + 900)) - 450

    const irisX = IRIS_CX + driftX
    const irisY = IRIS_CY + driftY
    const pupilX = irisX + IRIS_R * GAZE_BASE_X + gazeX
    const pupilY = irisY + IRIS_R * GAZE_BASE_Y + gazeY
    const pupilR = IRIS_R * PUPIL_RATIO

    const state: PassState = {
      fiberPhase,
      ringPhase,
      breath,
      scanCenter,
      irisX,
      irisY,
      pupilX,
      pupilY,
      pupilR,
    }

    this.pass(0, 0, 1, 0, state)
    // 残影：整体错开一点点再落一层极淡的网点，强化「刚闯进来」的瞬间。
    this.pass(GHOST_OFFSET_X, GHOST_OFFSET_Y, GHOST_STRENGTH * 0.55, 2, state)

    // 瞳孔：真正的实心圆盘（唯一锐利黑色焦点），压在网点之上，
    // 保证即便网点在中低密度区也不会让瞳孔散成一片糊点。
    this.dot(pupilX, pupilY, pupilR * 1.16, PUPIL, 0.16, 1)
    this.dot(pupilX, pupilY, pupilR, PUPIL, 0.92, 1)
    this.dot(pupilX, pupilY, pupilR * 0.55, PUPIL, 0.5, 1)

    this.ctx.putImageData(this.image, 0, 0)
  }

  private pass(
    offsetX: number,
    offsetY: number,
    strength: number,
    step: number,
    state: PassState,
  ): void {
    for (let row = 0; row * CELL_H < H; row += step ? 2 : 1) {
      for (let col = 0; col * CELL_W < W; col += step ? 2 : 1) {
        const seed = hash(col, row)
        const x = col * CELL_W + CELL_W / 2 + offsetX + (seed - 0.5) * 2.6
        const y = row * CELL_H + CELL_H / 2 + offsetY + (hash(row, col) - 0.5) * 2.2

        const shade = this.sample(x, y, state, seed)
        if (shade === null) continue

        const cover = shade.cover
        if (cover < 0.035) continue

        // 普通格子把直径压到格子宽度以内，高密度区也留出纸色缝隙，避免网点
        // 连成一整块深色；瞳孔例外，允许点与点咬合成一块实心黑，作为唯一焦点。
        const base = shade.isPupil ? PUPIL_DOT_BASE : DOT_BASE
        const radius = base * Math.sqrt(cover) * (step ? 1.16 : 1)
        const alpha = Math.min(0.72, 0.30 + cover * 0.60) * strength
        if (alpha < 0.02) continue
        this.dot(x, y, radius, shade.rgb, alpha, step ? 0.62 : 1)
      }
    }
  }

  private sample(
    x: number,
    y: number,
    state: PassState,
    seed: number,
  ): { cover: number; rgb: readonly [number, number, number]; isPupil: boolean } | null {
    const irisDX = x - state.irisX
    const irisDY = y - state.irisY
    const distance = Math.sqrt(irisDX * irisDX + irisDY * irisDY)
    const d = distance / IRIS_R

    const angle = Math.atan2(irisDY, irisDX)
    const fiber = Math.sin(angle * 22 + 1.6 * Math.sin(angle * 6 + state.fiberPhase))
    const ring = Math.sin(d * 26 - state.ringPhase)
    const texture = (0.5 + 0.5 * fiber) * (0.72 + 0.28 * (0.5 + 0.5 * ring))
    const grain = 0.5 + 0.5 * Math.sin(x * 0.05 + y * 0.09)

    let cover = 0
    let rgb: readonly [number, number, number] = INK
    let isPupil = false

    if (d < PUPIL_RATIO) {
      // 瞳孔：唯一的实心黑，作为与正文首字对视的焦点。
      cover = 1
      rgb = PUPIL
      isPupil = true
    } else if (d < 1) {
      // 虹膜：墨 / 古铜 / 橄榄绿混排纤维，外缘一圈墨色角膜环。
      cover = 0.62 + 0.34 * texture
      rgb = seed < 0.4 ? BRONZE : seed < 0.76 ? OLIVE : INK
      if (d > LIMBAL_INNER) {
        cover = Math.max(cover, 0.86 + 0.14 * texture)
        rgb = INK
      }
      // 下缘（正文一侧）减薄，保证正文段落可读。
      const lower = smooth01((irisDY / IRIS_R - 0.1) / 0.6)
      cover *= 1 - 0.4 * lower
    } else {
      // 虹膜之外：向上弥散的墨云压到编号与标题字形上，其余方向只留极淡渗透。
      const up = Math.max(0, state.irisY - y)
      const spill =
        up > 0
          ? SPILL_GAIN *
            Math.exp(-Math.pow(up / SPILL_UP, SPILL_POWER) - Math.pow(irisDX / SPILL_X, 2))
          : 0
      const bleed = BLEED_GAIN * Math.exp(-(d - 1) * BLEED_DECAY)
      cover = Math.max(spill, bleed) * (0.82 + 0.36 * grain)
      rgb = seed < 0.44 ? INK : seed < 0.72 ? BRONZE : OLIVE
    }

    // 高光：虹膜左上角一小簇红色点缀，红色只在极少量格点上出现。
    if (!isPupil && d < 1.05) {
      const hx = x - (state.irisX - IRIS_R * 0.34)
      const hy = y - (state.irisY - IRIS_R * 0.32)
      if (hx * hx + hy * hy < IRIS_R * IRIS_R * 0.03) {
        cover = Math.max(cover, 0.55)
        if (seed < 0.62) rgb = EMBER
      }
    }

    // 闯入方向（虹膜右侧）略密、左外侧逐步稀疏消散。
    const lateral = (x - state.irisX) / IRIS_R
    const asymmetry = 0.82 + 0.18 * smooth01((lateral + 2.4) / 3)

    // 画布边界的收边，避免出现直边裁切。
    const fade =
      smooth01((x - 1) / 20) * smooth01((y - 2) / 40) * smooth01((H - 4 - y) / 76)

    // 瞳孔是唯一允许做实的地方：不吃稀疏衰减，保持锐利焦点。
    cover *= (isPupil ? 1 : asymmetry) * fade * state.breath

    // 一道很浅的横向扫描带，让网点有呼吸感，不至于死板。
    const scan = Math.exp(-Math.pow((x - state.scanCenter) / 150, 2))
    cover *= 1 - 0.14 * scan

    if (cover <= 0) return null
    return { cover: clamp01(cover), rgb, isPupil }
  }

  private dot(
    cx: number,
    cy: number,
    radius: number,
    rgb: readonly [number, number, number],
    alpha: number,
    strength: number,
  ): void {
    const reach = radius + 0.9
    const x0 = Math.max(0, Math.floor(cx - reach))
    const x1 = Math.min(W - 1, Math.ceil(cx + reach))
    const y0 = Math.max(0, Math.floor(cy - reach))
    const y1 = Math.min(H - 1, Math.ceil(cy + reach))
    if (x0 > x1 || y0 > y1) return

    for (let py = y0; py <= y1; py += 1) {
      const ddy = py + 0.5 - cy
      for (let px = x0; px <= x1; px += 1) {
        const ddx = px + 0.5 - cx
        const dist = Math.sqrt(ddx * ddx + ddy * ddy)
        let coverage = radius - dist + 0.5
        if (coverage <= 0) continue
        if (coverage > 1) coverage = 1
        const a = alpha * coverage * strength
        if (a <= 0.004) continue
        const offset = (py * W + px) * 4
        const inverse = 1 - a
        this.buf[offset] = this.buf[offset] * inverse + rgb[0] * a
        this.buf[offset + 1] = this.buf[offset + 1] * inverse + rgb[1] * a
        this.buf[offset + 2] = this.buf[offset + 2] * inverse + rgb[2] * a
        this.buf[offset + 3] = this.buf[offset + 3] * inverse + 255 * a
      }
    }
  }
}
