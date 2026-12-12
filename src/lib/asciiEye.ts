const TAU = Math.PI * 2

const ROWS = 54
const COLS = 160
const CELL_W = 6
const CELL_H = 12
const CANVAS_W = 960
const CANVAS_H = 648
const CELL_COUNT = ROWS * COLS
const GLYPH_COUNT = 13
const TIER_COUNT = 6
const TILE_VALUES = CELL_W * CELL_H * 3
const ATLAS_WIDTH = GLYPH_COUNT * CELL_W
const GRID_SEGMENT_VALUES = CELL_COUNT
const GRID_SEGMENT_BYTES = GRID_SEGMENT_VALUES * 4
const GRID_TOTAL_BYTES = GRID_SEGMENT_BYTES * 6
const EVENT_PLAN_COUNT = 1000

const CENTER_X = CANVAS_W / 2
const CENTER_Y = CANVAS_H / 2
const RADIUS_X = 320.5895
const RADIUS_Y = 304.56
const LID_CURVE_POWER = 0.42
const IRIS_RADIUS_RATIO = 0.48
const IRIS_RADIUS_WOBBLE = 0.028
const IRIS_DRIFT_X = 2.0
const IRIS_DRIFT_Y = 1.5
const PUPIL_RADIUS = 0.34
const PUPIL_WOBBLE = 0.045
const GAZE_FOLLOW_STRENGTH = 0.5
const GAZE_SMOOTHING = 0.075
const FIELD_SLOW_PERIOD_A = 7.3
const FIELD_SLOW_PERIOD_B = 11.6
const FIELD_SLOW_PERIOD_C = 19.4

const TIER_RGB: ReadonlyArray<readonly [number, number, number]> = [
  [5, 3, 4],
  [42, 5, 16],
  [122, 10, 30],
  [196, 20, 52],
  [255, 17, 58],
  [255, 242, 244],
]
const TIER_ENTER: ReadonlyArray<number> = [0.1, 0.26, 0.42, 0.58, 0.9972]
const TIER_EXIT: ReadonlyArray<number> = [0.094, 0.254, 0.414, 0.574, 0.9912]
const TIER_SETTLE_ROUNDS = 4

const GLYPH_DEAD_ZONE_HALF = 0.65
const GLYPH_MAX_STEP_QUIET = 1
const GLYPH_MAX_STEP_RELAX = 3

const SCAN_HZ = 1.0
const SCAN_AMPLITUDE = 0.015

const BREATHING_TAU = 0.15
const BREATHING_COMPONENTS: ReadonlyArray<readonly [number, number, number]> = [
  [0.012, 0.28, 0],
  [0.006, 1.0, Math.PI / 3],
]

const BLINK_SCHEDULE: ReadonlyArray<readonly [number, number]> = [
  [3.1, 0.42],
  [8.55, 0.36],
  [12.4, 0.3],
]
const BLINK_DEPTH = 0.94
const BLINK_CYCLE_SECONDS = 14

const EVENT_PERIOD = 5.0
const EVENT_ATTACK = 0.06
const EVENT_SUSTAIN = 0.12
const EVENT_DECAY = 0.17
const EVENT_DURATION = EVENT_ATTACK + EVENT_SUSTAIN + EVENT_DECAY
const EVENT_TRAVEL_TOP = 0.15
const EVENT_TRAVEL_BOTTOM = 0.85
const EVENT_SECONDARY_OFFSET = 0.12
const TEAR_MIN_SHIFT_COLS = 2

const POST_SCANLINE_EVERY = 3
const POST_SCANLINE_FACTOR = 0.93
const POST_RED_OFFSET = 1
const POST_EVENT_RED_OFFSET = 3
const BLOOM_STRENGTH = 0.24
const BLOOM_ITERATIONS = 2
const BLOOM_DOWNSAMPLE = 4
const BLOOM_WEIGHT = 0.2

const BRIGHTNESS_REFERENCE = 5.8703
const BRIGHTNESS_ONE_HZ_AMPLITUDE = 0.013
const BRIGHTNESS_SLOW_AMPLITUDE = 0.005
const BRIGHTNESS_SLOW_HZ = 0.28
const BRIGHTNESS_BLINK_GUARD = 0.995
const BRIGHTNESS_MIN_GAIN_DELTA = 0.0005
const LUMINANCE_SAMPLE_STRIDE = 1
const REC709_R = 0.2126
const REC709_G = 0.7152
const REC709_B = 0.0722

const DRIFT_COMPONENTS: ReadonlyArray<readonly [number, number, number]> = [
  [0.003, 7.3, 0.0],
  [0.003, 11.6, 1.1],
  [0.002, 19.4, 2.3],
]

type EyeScatter = {
  top: number
  left: number
  height: number
  width: number
  strength: number
}

type EyeEvent = {
  mainHeight: number
  mainShift: number
  hasSecondary: boolean
  secondaryHeight: number
  secondaryShift: number
  scatters: EyeScatter[]
}

type EyeParamsFile = {
  version?: string
}

type EyePlanFile = {
  events?: EyeEvent[]
}

function clampUnit(value: number): number {
  if (value < 0) return 0
  if (value > 1) return 1
  return value
}

function blinkFactor(t: number): number {
  const local = t % BLINK_CYCLE_SECONDS
  let factor = 1
  for (let index = 0; index < BLINK_SCHEDULE.length; index += 1) {
    const start = BLINK_SCHEDULE[index][0]
    const duration = BLINK_SCHEDULE[index][1]
    const progress = (local - start) / duration
    if (progress >= 0 && progress <= 1) {
      const candidate = 1 - BLINK_DEPTH * Math.sin(progress * Math.PI)
      if (candidate < factor) factor = candidate
    }
  }
  return factor
}

function driftValue(t: number): number {
  let total = 0
  for (let index = 0; index < DRIFT_COMPONENTS.length; index += 1) {
    const amplitude = DRIFT_COMPONENTS[index][0]
    const period = DRIFT_COMPONENTS[index][1]
    const phase = DRIFT_COMPONENTS[index][2]
    total += amplitude * Math.sin((TAU * t) / period + phase)
  }
  return total
}

function scanModulation(t: number): number {
  return 1 + SCAN_AMPLITUDE * Math.sin(TAU * SCAN_HZ * t)
}

function brightnessEnvelope(t: number): number {
  return (
    1 +
    BRIGHTNESS_ONE_HZ_AMPLITUDE * Math.sin(TAU * 1.0 * t) +
    BRIGHTNESS_SLOW_AMPLITUDE * Math.sin(TAU * BRIGHTNESS_SLOW_HZ * t)
  )
}

function breathingLevel(t: number): number {
  let total = 0
  for (let index = 0; index < BREATHING_COMPONENTS.length; index += 1) {
    const amplitude = BREATHING_COMPONENTS[index][0]
    const hertz = BREATHING_COMPONENTS[index][1]
    const phase = BREATHING_COMPONENTS[index][2]
    const omega = TAU * hertz
    const attenuation = 1 / Math.sqrt(1 + (omega * BREATHING_TAU) ** 2)
    const lag = Math.atan(omega * BREATHING_TAU)
    total += amplitude * attenuation * Math.sin(omega * t + phase - lag)
  }
  return 1 + total
}

type EventPhase = {
  index: number
  local: number
  envelope: number
  progress: number
}

function eventPhase(t: number): EventPhase {
  const index = Math.floor(t / EVENT_PERIOD)
  const local = t - index * EVENT_PERIOD
  let envelope: number
  if (local < EVENT_ATTACK) {
    envelope = local / EVENT_ATTACK
  } else if (local < EVENT_ATTACK + EVENT_SUSTAIN) {
    envelope = 1
  } else if (local < EVENT_DURATION) {
    const span = local - (EVENT_ATTACK + EVENT_SUSTAIN)
    envelope = 0.5 * (1 + Math.cos((Math.PI * span) / EVENT_DECAY))
  } else {
    envelope = 0
  }
  const progress = Math.min(1, Math.max(0, local / EVENT_DURATION))
  return { index, local, envelope, progress }
}

function settleTier(tier: number, field: number, dither: number): number {
  let current = tier
  for (let round = 0; round < TIER_SETTLE_ROUNDS; round += 1) {
    let changed = false
    for (let level = 0; level < TIER_COUNT - 1; level += 1) {
      if (current === level && field > TIER_ENTER[level] + dither) {
        current = level + 1
        changed = true
      }
    }
    for (let level = TIER_COUNT - 1; level >= 1; level -= 1) {
      if (current === level && field < TIER_EXIT[level - 1] + dither) {
        current = level - 1
        changed = true
      }
    }
    if (!changed) break
  }
  return current
}

export class AsciiEyeRenderer {
  readonly imageData: ImageData

  private readonly tileLut: Float32Array
  private readonly grain: Float32Array
  private readonly glyphDither: Float32Array
  private readonly tierDither: Float32Array
  private readonly hold: Float32Array
  private readonly localWeight: Float32Array
  private readonly vignette: Float32Array
  private readonly eventPlan: EyeEvent[]

  private readonly field: Float32Array
  private readonly frame: Float32Array
  private readonly rollScratch: Float32Array
  private readonly redRow: Float32Array
  private readonly bloomSource: Float32Array
  private readonly bloomTarget: Float32Array

  private readonly indexCache: Uint8Array
  private readonly tierCache: Uint8Array
  private readonly lastChange: Float32Array

  private initialized = false
  private luminance = 0
  private gain = 1

  constructor(tileLut: Float32Array, grids: Float32Array, eventPlan: EyeEvent[]) {
    this.tileLut = tileLut
    this.eventPlan = eventPlan
    this.grain = grids.subarray(0, GRID_SEGMENT_VALUES)
    this.glyphDither = grids.subarray(GRID_SEGMENT_VALUES, GRID_SEGMENT_VALUES * 2)
    this.tierDither = grids.subarray(GRID_SEGMENT_VALUES * 2, GRID_SEGMENT_VALUES * 3)
    this.hold = grids.subarray(GRID_SEGMENT_VALUES * 3, GRID_SEGMENT_VALUES * 4)
    this.localWeight = grids.subarray(GRID_SEGMENT_VALUES * 4, GRID_SEGMENT_VALUES * 5)
    this.vignette = grids.subarray(GRID_SEGMENT_VALUES * 5, GRID_SEGMENT_VALUES * 6)

    this.field = new Float32Array(CELL_COUNT)
    this.frame = new Float32Array(CANVAS_W * CANVAS_H * 3)
    this.rollScratch = new Float32Array(CELL_COUNT)
    this.redRow = new Float32Array(CANVAS_W)
    this.bloomSource = new Float32Array((CANVAS_W / BLOOM_DOWNSAMPLE) * (CANVAS_H / BLOOM_DOWNSAMPLE) * 3)
    this.bloomTarget = new Float32Array(this.bloomSource.length)

    this.indexCache = new Uint8Array(CELL_COUNT)
    this.tierCache = new Uint8Array(CELL_COUNT)
    this.lastChange = new Float32Array(CELL_COUNT).fill(-1e9)

    this.imageData = new ImageData(CANVAS_W, CANVAS_H)
  }

  get lastLuminance(): number {
    return this.luminance
  }

  get lastGain(): number {
    return this.gain
  }

  render(t: number, gazeX: number, gazeY: number): ImageData {
    const blink = blinkFactor(t)
    const phase = eventPhase(t)
    const relax = blink < BRIGHTNESS_BLINK_GUARD || phase.envelope > 0.01

    this.buildField(t, gazeX, gazeY, blink)
    this.applyEvent(t, phase)
    this.quantize(t, relax)
    this.compose(t, phase.envelope, blink)
    return this.imageData
  }

  private buildField(t: number, gazeX: number, gazeY: number, blink: number): void {
    const field = this.field
    const irisRadius = RADIUS_X * IRIS_RADIUS_RATIO * (1 + IRIS_RADIUS_WOBBLE * Math.sin((TAU * t) / FIELD_SLOW_PERIOD_A))
    const irisCenterX =
      CENTER_X + gazeX * RADIUS_X * GAZE_FOLLOW_STRENGTH + IRIS_DRIFT_X * Math.sin((TAU * t) / FIELD_SLOW_PERIOD_B)
    const irisCenterY =
      CENTER_Y +
      gazeY * RADIUS_Y * GAZE_FOLLOW_STRENGTH +
      IRIS_DRIFT_Y * Math.sin((TAU * t) / FIELD_SLOW_PERIOD_C + 0.6)
    const pupilRadius = PUPIL_RADIUS * (1 + PUPIL_WOBBLE * Math.sin(TAU * 1.0 * t))
    const fiberPhase = (TAU * t) / FIELD_SLOW_PERIOD_B
    const ringPhase = TAU * 1.0 * t
    const drift = driftValue(t)

    for (let row = 0; row < ROWS; row += 1) {
      const y = (row + 0.5) * CELL_H
      const normalizedY = (y - CENTER_Y) / RADIUS_Y
      const absoluteY = Math.abs(normalizedY)
      for (let col = 0; col < COLS; col += 1) {
        const x = (col + 0.5) * CELL_W
        const normalizedX = (x - CENTER_X) / RADIUS_X
        const lidBase = 1 - normalizedX * normalizedX
        const lidCurve = lidBase > 0 ? Math.pow(lidBase, LID_CURVE_POWER) : 0
        const lidLimit = lidCurve * blink
        const inside = absoluteY < lidLimit
        const offsetX = x - irisCenterX
        const offsetY = y - irisCenterY
        const irisDistance = Math.sqrt(offsetX * offsetX + offsetY * offsetY) / irisRadius
        let luma: number
        if (inside) {
          const irisAngle = Math.atan2(offsetY, offsetX)
          const fiber = Math.sin(irisAngle * 26 + 1.8 * Math.sin(irisAngle * 7 + fiberPhase))
          const ring = Math.sin(irisDistance * 34 - ringPhase)
          const irisTexture = (0.5 + 0.5 * fiber) * (0.72 + 0.28 * (0.5 + 0.5 * ring))
          const scleraGrain = 0.5 + 0.5 * Math.sin(x * 0.07 + y * 0.11)
          luma = 0.24 + 0.1 * scleraGrain
          if (irisDistance < 1) luma = 0.56 + 0.44 * irisTexture
          if (irisDistance < pupilRadius) luma = 0
          const highlightX = x - (irisCenterX - irisRadius * 0.38)
          const highlightY = y - (irisCenterY + irisRadius * 0.4)
          if (Math.sqrt(highlightX * highlightX + highlightY * highlightY) < irisRadius * 0.2) luma = 1
          const lidEdge = (absoluteY - lidLimit) / 0.045
          luma += 0.7 * Math.exp(-lidEdge * lidEdge)
          const limbalEdge = (irisDistance - 1) / 0.05
          const limbal = 0.98 * Math.exp(-limbalEdge * limbalEdge)
          if (limbal > luma) luma = limbal
        } else {
          const outerEdge = (absoluteY - lidLimit) / 0.26
          const ambient = 0.05 + 0.075 * (0.5 + 0.5 * Math.sin(x * 0.045 + y * 0.07))
          luma = ambient + 0.1 * Math.exp(-outerEdge * outerEdge)
        }
        const cell = row * COLS + col
        const value = luma + this.grain[cell] + drift * this.localWeight[cell]
        field[cell] = clampUnit(value)
      }
    }
  }

  private applyEvent(t: number, phase: EventPhase): void {
    const field = this.field
    const scan = scanModulation(t)
    for (let cell = 0; cell < CELL_COUNT; cell += 1) {
      field[cell] = clampUnit(field[cell] * scan)
    }
    if (phase.envelope <= 0) return

    const record = this.eventPlan[phase.index % EVENT_PLAN_COUNT]
    const centerRow = ROWS * (EVENT_TRAVEL_TOP + (EVENT_TRAVEL_BOTTOM - EVENT_TRAVEL_TOP) * phase.progress)
    const mainHeight = record.mainHeight
    let mainTop = Math.round(centerRow - mainHeight * 0.5)
    if (mainTop < 0) mainTop = 0
    else if (mainTop > ROWS - mainHeight) mainTop = ROWS - mainHeight
    const direction = record.mainShift >= 0 ? 1 : -1
    const magnitude = Math.max(TEAR_MIN_SHIFT_COLS, Math.round(Math.abs(record.mainShift) * phase.envelope))
    this.rollSegment(mainTop * COLS, mainHeight * COLS, direction * magnitude)

    if (record.hasSecondary) {
      const secondaryHeight = record.secondaryHeight
      const secondaryCenter = centerRow - ROWS * EVENT_SECONDARY_OFFSET
      let secondaryTop = Math.round(secondaryCenter - secondaryHeight * 0.5)
      if (secondaryTop < 0) secondaryTop = 0
      else if (secondaryTop > ROWS - secondaryHeight) secondaryTop = ROWS - secondaryHeight
      this.rollSegment(secondaryTop * COLS, secondaryHeight * COLS, record.secondaryShift)
    }

    for (let index = 0; index < record.scatters.length; index += 1) {
      const scatter = record.scatters[index]
      const top = Math.min(ROWS - 1, scatter.top)
      const left = Math.min(COLS - 1, scatter.left)
      const bottom = Math.min(ROWS, top + scatter.height)
      const right = Math.min(COLS, left + scatter.width)
      const gain = 1 + (scatter.strength - 1) * phase.envelope
      for (let row = top; row < bottom; row += 1) {
        const lineStart = row * COLS
        for (let col = left; col < right; col += 1) {
          field[lineStart + col] = clampUnit(field[lineStart + col] * gain)
        }
      }
    }
  }

  private rollSegment(start: number, length: number, shift: number): void {
    if (length <= 0) return
    let normalized = shift % COLS
    if (normalized < 0) normalized += COLS
    if (normalized === 0) return
    const field = this.field
    const scratch = this.rollScratch
    for (let rowOffset = 0; rowOffset < length; rowOffset += COLS) {
      for (let col = 0; col < COLS; col += 1) {
        const source = col - normalized
        scratch[rowOffset + col] = field[start + rowOffset + (source < 0 ? source + COLS : source)]
      }
    }
    field.set(scratch.subarray(0, length), start)
  }

  private quantize(t: number, relax: boolean): void {
    const field = this.field
    const scan = scanModulation(t)
    const inverseScan = 1 / scan
    const maxStep = relax ? GLYPH_MAX_STEP_RELAX : GLYPH_MAX_STEP_QUIET
    const first = !this.initialized

    for (let cell = 0; cell < CELL_COUNT; cell += 1) {
      const value = field[cell]
      const position = value * GLYPH_COUNT + this.glyphDither[cell]
      let candidate = Math.trunc(position)
      if (candidate < 0) candidate = 0
      else if (candidate > GLYPH_COUNT - 1) candidate = GLYPH_COUNT - 1
      const tierField = clampUnit(value * inverseScan)
      const dither = this.tierDither[cell]

      if (first) {
        let tier = 0
        for (let level = 0; level < TIER_COUNT - 1; level += 1) {
          if (tierField >= TIER_ENTER[level] + dither) tier += 1
        }
        this.tierCache[cell] = settleTier(tier, tierField, dither)
        this.indexCache[cell] = candidate
        this.lastChange[cell] = t
        continue
      }

      const current = this.indexCache[cell]
      const switchable =
        Math.abs(position - (current + 0.5)) > GLYPH_DEAD_ZONE_HALF && t - this.lastChange[cell] >= this.hold[cell]
      if (switchable) {
        let step = candidate - current
        if (step > maxStep) step = maxStep
        else if (step < -maxStep) step = -maxStep
        let next = current + step
        if (next < 0) next = 0
        else if (next > GLYPH_COUNT - 1) next = GLYPH_COUNT - 1
        this.indexCache[cell] = next
        this.lastChange[cell] = t
      }
      this.tierCache[cell] = settleTier(this.tierCache[cell], tierField, dither)
    }
    this.initialized = true
  }

  private compose(t: number, envelope: number, blink: number): void {
    const frame = this.frame
    const tileLut = this.tileLut
    const breathing = breathingLevel(t)

    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const cell = row * COLS + col
        const tileBase = (this.indexCache[cell] * TIER_COUNT + this.tierCache[cell]) * TILE_VALUES
        const baseScale = this.vignette[cell] * breathing
        for (let line = 0; line < CELL_H; line += 1) {
          const frameRow = row * CELL_H + line
          const scale = frameRow % POST_SCANLINE_EVERY === 0 ? baseScale * POST_SCANLINE_FACTOR : baseScale
          const frameOffset = (frameRow * CANVAS_W + col * CELL_W) * 3
          const tileLine = tileBase + line * CELL_W * 3
          for (let pixel = 0; pixel < CELL_W; pixel += 1) {
            const target = frameOffset + pixel * 3
            const source = tileLine + pixel * 3
            frame[target] = tileLut[source] * scale
            frame[target + 1] = tileLut[source + 1] * scale
            frame[target + 2] = tileLut[source + 2] * scale
          }
        }
      }
    }

    const redOffset = POST_RED_OFFSET + Math.round((POST_EVENT_RED_OFFSET - POST_RED_OFFSET) * envelope)
    this.shiftRedChannel(redOffset)
    this.applyBloom()

    let sum = 0
    let samples = 0
    const pixelCount = CANVAS_W * CANVAS_H
    for (let pixel = 0; pixel < pixelCount; pixel += LUMINANCE_SAMPLE_STRIDE) {
      const offset = pixel * 3
      sum += REC709_R * frame[offset] + REC709_G * frame[offset + 1] + REC709_B * frame[offset + 2]
      samples += 1
    }
    const luminance = (sum / samples) * 255
    this.luminance = luminance

    let gain = 1
    if (blink >= BRIGHTNESS_BLINK_GUARD && luminance > 0) {
      const target = BRIGHTNESS_REFERENCE * brightnessEnvelope(t)
      const candidate = target / luminance
      if (Math.abs(candidate - 1) >= BRIGHTNESS_MIN_GAIN_DELTA) gain = candidate
    }
    this.gain = gain

    const data = this.imageData.data
    const outputScale = 255 * gain
    for (let index = 0; index < pixelCount; index += 1) {
      const frameOffset = index * 3
      const dataOffset = index * 4
      data[dataOffset] = frame[frameOffset] * outputScale
      data[dataOffset + 1] = frame[frameOffset + 1] * outputScale
      data[dataOffset + 2] = frame[frameOffset + 2] * outputScale
      data[dataOffset + 3] = 255
    }
  }

  private shiftRedChannel(offset: number): void {
    if (offset === 0) return
    const frame = this.frame
    const rowLength = CANVAS_W * 3
    const row = this.redRow
    for (let index = 0; index < CANVAS_H; index += 1) {
      const base = index * rowLength
      for (let col = 0; col < CANVAS_W; col += 1) {
        let source = col - offset
        if (source < 0) source += CANVAS_W
        row[col] = frame[base + source * 3]
      }
      for (let col = 0; col < CANVAS_W; col += 1) {
        frame[base + col * 3] = row[col]
      }
    }
  }

  private applyBloom(): void {
    const frame = this.frame
    const width = CANVAS_W / BLOOM_DOWNSAMPLE
    const height = CANVAS_H / BLOOM_DOWNSAMPLE
    let source = this.bloomSource
    let target = this.bloomTarget

    for (let row = 0; row < height; row += 1) {
      for (let col = 0; col < width; col += 1) {
        const frameOffset = (row * BLOOM_DOWNSAMPLE * CANVAS_W + col * BLOOM_DOWNSAMPLE) * 3
        const offset = (row * width + col) * 3
        source[offset] = frame[frameOffset]
        source[offset + 1] = frame[frameOffset + 1]
        source[offset + 2] = frame[frameOffset + 2]
      }
    }

    for (let iteration = 0; iteration < BLOOM_ITERATIONS; iteration += 1) {
      for (let row = 0; row < height; row += 1) {
        const up = row === 0 ? height - 1 : row - 1
        const down = row === height - 1 ? 0 : row + 1
        for (let col = 0; col < width; col += 1) {
          const left = col === 0 ? width - 1 : col - 1
          const right = col === width - 1 ? 0 : col + 1
          const center = (row * width + col) * 3
          const upOffset = (up * width + col) * 3
          const downOffset = (down * width + col) * 3
          const leftOffset = (row * width + left) * 3
          const rightOffset = (row * width + right) * 3
          for (let channel = 0; channel < 3; channel += 1) {
            target[center + channel] =
              (source[center + channel] +
                source[upOffset + channel] +
                source[downOffset + channel] +
                source[leftOffset + channel] +
                source[rightOffset + channel]) *
              BLOOM_WEIGHT
          }
        }
      }
      const swap = source
      source = target
      target = swap
    }

    for (let row = 0; row < CANVAS_H; row += 1) {
      const sourceRow = Math.min(height - 1, Math.floor(row / BLOOM_DOWNSAMPLE))
      for (let col = 0; col < CANVAS_W; col += 1) {
        const sourceCol = Math.min(width - 1, Math.floor(col / BLOOM_DOWNSAMPLE))
        const bloomOffset = (sourceRow * width + sourceCol) * 3
        const frameOffset = (row * CANVAS_W + col) * 3
        frame[frameOffset] = clampUnit(frame[frameOffset] + source[bloomOffset] * BLOOM_STRENGTH)
        frame[frameOffset + 1] = clampUnit(frame[frameOffset + 1] + source[bloomOffset + 1] * BLOOM_STRENGTH)
        frame[frameOffset + 2] = clampUnit(frame[frameOffset + 2] + source[bloomOffset + 2] * BLOOM_STRENGTH)
      }
    }
  }
}

function buildTileLut(atlasPixels: Uint8ClampedArray): Float32Array {
  const lut = new Float32Array(GLYPH_COUNT * TIER_COUNT * TILE_VALUES)
  for (let glyph = 0; glyph < GLYPH_COUNT; glyph += 1) {
    for (let tier = 0; tier < TIER_COUNT; tier += 1) {
      const base = (glyph * TIER_COUNT + tier) * TILE_VALUES
      const color = TIER_RGB[tier]
      for (let line = 0; line < CELL_H; line += 1) {
        for (let pixel = 0; pixel < CELL_W; pixel += 1) {
          const atlasOffset = (line * ATLAS_WIDTH + glyph * CELL_W + pixel) * 4 + 3
          const gray = atlasPixels[atlasOffset] / 255
          const target = base + (line * CELL_W + pixel) * 3
          lut[target] = (gray * color[0]) / 255
          lut[target + 1] = (gray * color[1]) / 255
          lut[target + 2] = (gray * color[2]) / 255
        }
      }
    }
  }
  return lut
}

function readAtlasPixels(bitmap: ImageBitmap): Uint8ClampedArray {
  const canvas = document.createElement('canvas')
  canvas.width = ATLAS_WIDTH
  canvas.height = CELL_H
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('ascii-eye atlas canvas unavailable')
  context.drawImage(bitmap, 0, 0)
  return context.getImageData(0, 0, ATLAS_WIDTH, CELL_H).data
}

export async function loadAsciiEyeRenderer(baseUrl: string): Promise<AsciiEyeRenderer> {
  const root = `${baseUrl.replace(/\/$/, '')}/ascii-eye/`
  const responses = await Promise.all([
    fetch(`${root}eye_params.json`),
    fetch(`${root}static_grids_160x54.bin`),
    fetch(`${root}glyph_atlas_1x.png`),
    fetch(`${root}event_plan.json`),
  ])
  for (let index = 0; index < responses.length; index += 1) {
    if (!responses[index].ok) throw new Error(`ascii-eye asset ${index} unavailable`)
  }

  const params = (await responses[0].json()) as EyeParamsFile
  if (params.version !== 'web-embed-1') throw new Error('ascii-eye params version mismatch')

  const gridBuffer = await responses[1].arrayBuffer()
  if (gridBuffer.byteLength !== GRID_TOTAL_BYTES) throw new Error('ascii-eye grid size mismatch')
  const grids = new Float32Array(gridBuffer)

  const plan = (await responses[3].json()) as EyePlanFile
  if (!plan.events || plan.events.length !== EVENT_PLAN_COUNT) throw new Error('ascii-eye event plan mismatch')

  const bitmap = await createImageBitmap(await responses[2].blob())
  let atlasPixels: Uint8ClampedArray
  try {
    atlasPixels = readAtlasPixels(bitmap)
  } finally {
    bitmap.close()
  }

  return new AsciiEyeRenderer(buildTileLut(atlasPixels), grids, plan.events)
}

export const asciiEyeGeometry = {
  width: CANVAS_W,
  height: CANVAS_H,
  gazeSmoothing: GAZE_SMOOTHING,
}
