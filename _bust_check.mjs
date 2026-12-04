import { preview } from 'vite'
import { chromium } from 'playwright'
import fs from 'node:fs'

const BASE = 'http://127.0.0.1:4174'
const SHOTS = '_bust_shots'
const server = await preview({ preview: { host: '127.0.0.1', port: 4174, strictPort: true } })

const fails = []
const ok = (m) => console.log('PASS  ' + m)
const bad = (m) => { fails.push(m); console.log('FAIL  ' + m) }

fs.mkdirSync(SHOTS, { recursive: true })

const launchArgs = ['--enable-unsafe-swiftshader']
let browser
try {
  browser = await chromium.launch({ headless: true, args: launchArgs })
} catch {

  browser = await chromium.launch({ headless: true, channel: 'msedge', args: launchArgs })
}

async function centerLuma(page, buffer) {
  const dataUrl = 'data:image/png;base64,' + buffer.toString('base64')
  return page.evaluate(async (url) => {
    const img = new Image()
    img.src = url
    await img.decode()
    const c = document.createElement('canvas')
    c.width = img.width
    c.height = img.height
    const g = c.getContext('2d')
    if (!g) return -1
    g.drawImage(img, 0, 0)
    const w = Math.floor(img.width * 0.16)
    const h = Math.floor(img.height * 0.16)
    const d = g.getImageData(
      Math.floor((img.width - w) / 2),
      Math.floor((img.height - h) / 2),
      w,
      h,
    ).data
    let sum = 0
    for (let i = 0; i < d.length; i += 4) {
      sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
    }
    return sum / (d.length / 4)
  }, dataUrl)
}

async function imageDiff(page, a, b) {
  const ua = 'data:image/png;base64,' + a.toString('base64')
  const ub = 'data:image/png;base64,' + b.toString('base64')
  return page.evaluate(async ([x, y]) => {
    const load = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i }
    const [ia, ib] = await Promise.all([load(x), load(y)])
    const c = document.createElement('canvas')
    c.width = ia.width; c.height = ia.height
    const g = c.getContext('2d')
    g.drawImage(ia, 0, 0)
    const da = g.getImageData(0, 0, c.width, c.height).data
    g.clearRect(0, 0, c.width, c.height)
    g.drawImage(ib, 0, 0)
    const db = g.getImageData(0, 0, c.width, c.height).data
    let sum = 0
    for (let i = 0; i < da.length; i += 4) {
      sum += Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2])
    }
    return sum / (da.length / 4) / 3
  }, [ua, ub])
}

async function imageDiffOutsideLens(page, a, b) {
  const ua = 'data:image/png;base64,' + a.toString('base64')
  const ub = 'data:image/png;base64,' + b.toString('base64')
  return page.evaluate(async ([x, y]) => {
    const load = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i }
    const [ia, ib] = await Promise.all([load(x), load(y)])
    const c = document.createElement('canvas')
    c.width = ia.width; c.height = ia.height
    const g = c.getContext('2d')
    g.drawImage(ia, 0, 0)
    const da = g.getImageData(0, 0, c.width, c.height).data
    g.clearRect(0, 0, c.width, c.height)
    g.drawImage(ib, 0, 0)
    const db = g.getImageData(0, 0, c.width, c.height).data
    const x0 = Math.floor(c.width * 0.35), x1 = Math.ceil(c.width * 0.65)
    const y0 = Math.floor(c.height * 0.35), y1 = Math.ceil(c.height * 0.65)
    let sum = 0, n = 0
    for (let yy = 0; yy < c.height; yy++) {
      for (let xx = 0; xx < c.width; xx++) {
        if (xx >= x0 && xx < x1 && yy >= y0 && yy < y1) continue
        const i = (yy * c.width + xx) * 4
        sum += Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2])
        n++
      }
    }
    return n ? sum / n / 3 : 0
  }, [ua, ub])
}

async function openAbout(options) {
  const ctx = await browser.newContext(options)
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(BASE + '/about', { waitUntil: 'networkidle' })
  const plate = page.locator('.bust-stage__3d .bust-plate')
  await plate.waitFor({ state: 'visible' })
  await plate.scrollIntoViewIfNeeded()
  return { ctx, page, plate, errors }
}

{
  const { ctx, page, plate, errors } = await openAbout({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  })

  await page.waitForFunction(
    () => document.querySelector('.bust-stage__3d .bust-plate')?.dataset.mode === 'live',
    null,
    { timeout: 8000 },
  ).catch(() => {})


  await page.waitForTimeout(1600)

  const info = await page.evaluate(() => {
    const p = document.querySelector('.bust-stage__3d .bust-plate')
    const c = p?.querySelector('canvas')
    const img = p?.querySelector('img')
    const r = p?.getBoundingClientRect()
    return {
      mode: p?.dataset.mode,
      canvasW: c?.width ?? 0,
      canvasH: c?.height ?? 0,
      cssW: Math.round(r?.width ?? 0),
      cssH: Math.round(r?.height ?? 0),
      canvasOpacity: c ? getComputedStyle(c).opacity : '',
      imgOpacity: img ? getComputedStyle(img).opacity : '',
      h1: document.querySelectorAll('h1').length,
      scrollW: document.documentElement.scrollWidth,
      clientW: document.documentElement.clientWidth,
    }
  })

  info.mode === 'live' ? ok('[桌面] WebGL 进入 live') : bad(`[桌面] data-mode = ${info.mode}`)
  info.canvasW >= info.cssW && info.canvasH >= info.cssH
    ? ok(`[桌面] 画布 ${info.canvasW}×${info.canvasH}，图版 ${info.cssW}×${info.cssH}`)
    : bad(`[桌面] 画布小于图版：${info.canvasW}×${info.canvasH} vs ${info.cssW}×${info.cssH}`)
  Math.abs(info.cssW / info.cssH - 11 / 15) < 0.02
    ? ok('[桌面] 图版比例 11:15')
    : bad(`[桌面] 图版比例 ${info.cssW}/${info.cssH} = ${(info.cssW / info.cssH).toFixed(3)}`)
  Number(info.canvasOpacity) > 0.9 && Number(info.imgOpacity) < 0.1
    ? ok('[桌面] 画布已接管、静态图已让位')
    : bad(`[桌面] canvas=${info.canvasOpacity} img=${info.imgOpacity}`)
  info.h1 === 1 ? ok('[桌面] 页面仍是单 h1') : bad(`[桌面] h1 = ${info.h1}`)
  info.scrollW <= info.clientW + 1
    ? ok('[桌面] 无横向溢出')
    : bad(`[桌面] 横向溢出 ${info.scrollW} > ${info.clientW}`)
  if (errors.length) bad('[桌面] 控制台错误: ' + errors.join(' | '))
  else ok('[桌面] 无控制台错误')

  const box = await plate.boundingBox()
  if (!box) {
    bad('[桌面] 拿不到图版坐标')
  } else {
    await plate.screenshot({ path: `${SHOTS}/01-desktop-still.png` })

    const spinA = fs.readFileSync(`${SHOTS}/01-desktop-still.png`)
    await page.waitForTimeout(2600)
    await plate.screenshot({ path: `${SHOTS}/01b-desktop-spin.png` })
    const spinB = fs.readFileSync(`${SHOTS}/01b-desktop-spin.png`)
    const diff = await imageDiff(page, spinA, spinB)
    diff > 1.2
      ? ok(`[3D] 模型持续自转，2.6s 帧差 ${diff.toFixed(2)}`)
      : bad(`[3D] 画面几乎不变（帧差 ${diff.toFixed(2)}），可能未旋转`)

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.waitForFunction(
      () => document.querySelector('.bust-stage__3d .bust-plate')?.dataset.hover === '1',
      null,
      { timeout: 3000 },
    ).catch(() => {})
    await page.waitForTimeout(700)

    const hovered = await page.evaluate(
      () => document.querySelector('.bust-stage__3d .bust-plate')?.dataset.hover,
    )
    hovered === '1' ? ok('[交互] 光标进入图版') : bad(`[交互] hover = ${hovered}`)

    const stillShot = fs.readFileSync(`${SHOTS}/01-desktop-still.png`)
    const stillLuma = await centerLuma(page, stillShot)

    await plate.screenshot({ path: `${SHOTS}/02-desktop-hover.png` })
    const hoverShot = fs.readFileSync(`${SHOTS}/02-desktop-hover.png`)
    const hoverLuma = await centerLuma(page, hoverShot)

    hoverLuma < stillLuma - 4
      ? ok(`[交互] 中心亮度 ${stillLuma.toFixed(1)} → ${hoverLuma.toFixed(1)}，网点被擦开露出深底`)
      : bad(`[交互] 中心亮度几乎没变：${stillLuma.toFixed(1)} → ${hoverLuma.toFixed(1)}`)


    await page.waitForTimeout(2200)
    await plate.screenshot({ path: `${SHOTS}/02b-desktop-hover-spin.png` })
    const hoverSpinB = fs.readFileSync(`${SHOTS}/02b-desktop-hover-spin.png`)
    const hoverDiff = await imageDiffOutsideLens(page, hoverShot, hoverSpinB)
    hoverDiff > 1.0
      ? ok(`[交互] 指针停留时雕像仍在自转（镜头外帧差 ${hoverDiff.toFixed(2)}）`)
      : bad(`[交互] 指针停留时雕像停转（镜头外帧差 ${hoverDiff.toFixed(2)}）`)

    await page.mouse.move(box.x - 60, box.y + box.height / 2)
    await page.waitForTimeout(350)
    const left = await page.evaluate(
      () => document.querySelector('.bust-stage__3d .bust-plate')?.dataset.hover,
    )
    left === '0' ? ok('[交互] 光标离开后复位') : bad(`[交互] 离开后 hover = ${left}`)
    await page.waitForTimeout(900)
    await plate.screenshot({ path: `${SHOTS}/03-desktop-back.png` })
  }

  await ctx.close()
}

{
  const { ctx, page, plate, errors } = await openAbout({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  await page.waitForFunction(
    () => ['static', 'fail'].includes(document.querySelector('.bust-stage__3d .bust-plate')?.dataset.mode || ''),
    null,
    { timeout: 8000 },
  ).catch(() => {})

  const info = await page.evaluate(() => {
    const p = document.querySelector('.bust-stage__3d .bust-plate')
    const c = p?.querySelector('canvas')
    return {
      mode: p?.dataset.mode,
      opacity: c ? getComputedStyle(c).opacity : '',
      w: c?.width ?? 0,
    }
  })
  info.mode === 'static' ? ok('[减动效] 静态帧模式') : bad(`[减动效] mode = ${info.mode}`)
  Number(info.opacity) > 0.9 ? ok('[减动效] 静态半调可见') : bad('[减动效] 画布不可见')
  info.w > 0 ? ok('[减动效] 画布已出帧') : bad('[减动效] 画布空')
  if (errors.length) bad('[减动效] 控制台错误: ' + errors.join(' | '))
  await plate.screenshot({ path: `${SHOTS}/04-reduced-motion.png` })
  await ctx.close()
}

{
  const { ctx, page, plate, errors } = await openAbout({
    viewport: { width: 375, height: 812 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  })
  await page.waitForFunction(
    () => ['live', 'static', 'fail'].includes(document.querySelector('.bust-stage__3d .bust-plate')?.dataset.mode || ''),
    null,
    { timeout: 8000 },
  ).catch(() => {})

  const info = await page.evaluate(() => {
    const p = document.querySelector('.bust-stage__3d .bust-plate')
    const r = p?.getBoundingClientRect()
    return {
      mode: p?.dataset.mode,
      w: Math.round(r?.width ?? 0),
      h: Math.round(r?.height ?? 0),
      scrollW: document.documentElement.scrollWidth,
      clientW: document.documentElement.clientWidth,
    }
  })
  info.mode === 'live' ? ok('[375] 触摸设备进入 live（手指可驱动消散）') : bad(`[375] mode = ${info.mode}`)
  info.w <= 375 ? ok(`[375] 图版宽 ${info.w}px`) : bad(`[375] 图版宽 ${info.w}px`)
  info.scrollW <= info.clientW + 1
    ? ok('[375] 无横向溢出')
    : bad(`[375] 横向溢出 ${info.scrollW} > ${info.clientW}`)
  if (errors.length) bad('[375] 控制台错误: ' + errors.join(' | '))


  const box = await plate.boundingBox()
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.waitForFunction(
      () => document.querySelector('.bust-stage__3d .bust-plate')?.dataset.hover === '1',
      null,
      { timeout: 3000 },
    ).catch(() => {})
    const hovered = await page.evaluate(() => document.querySelector('.bust-stage__3d .bust-plate')?.dataset.hover)
    hovered === '1' ? ok('[375] 指针进入触发消散镜头') : bad(`[375] hover = ${hovered}`)
    await page.waitForTimeout(500)
  }
  await plate.screenshot({ path: `${SHOTS}/05-mobile-375.png` })
  await ctx.close()
}

{
  const ctx = await browser.newContext()
  const chunkPath = fs.readdirSync('dist/assets')
    .find((n) => /^HalftoneBust-.*\.js$/.test(n))
  for (const [path, label] of [
    ['/bust/david-bust.webp', '静态兜底图'],
    ['/bust/david-bust.glb', '3D 模型（meshopt）'],
    [`/assets/${chunkPath || 'HalftoneBust.js'}`, '3D chunk（含 meshopt 解码器）'],
  ]) {
    const resp = await ctx.request.get(BASE + path)
    const size = Number(resp.headers()['content-length'] || 0)
    resp.status() === 200
      ? ok(`[素材] ${path} 200，${size || '未知'} bytes（${label}）`)
      : bad(`[素材] ${path} = ${resp.status()}（${label}）`)
  }
  await ctx.close()
}

await browser.close()
await new Promise((resolve) => server.httpServer.close(resolve))

console.log(fails.length === 0 ? '\n=== ALL PASS ===' : `\n=== FAIL: ${fails.length} ===`)
console.log(`截图：${SHOTS}/01–05`)
process.exit(fails.length === 0 ? 0 : 1)

