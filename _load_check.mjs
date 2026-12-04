import { preview } from 'vite'
import { chromium } from 'playwright'

const BASE = 'http://127.0.0.1:4177'
const server = await preview({ preview: { host: '127.0.0.1', port: 4177, strictPort: true } })
const fails = []
const ok = (m) => console.log('PASS  ' + m)
const bad = (m) => { fails.push(m); console.log('FAIL  ' + m) }

let browser
try {
  browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] })
} catch {
  browser = await chromium.launch({ headless: true, channel: 'msedge', args: ['--enable-unsafe-swiftshader'] })
}

async function run(viewport, label) {
  const ctx = await browser.newContext({ viewport })
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(String(e)))

  const client = await ctx.newCDPSession(page)
  await client.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (11 * 1024 * 1024) / 8,
    uploadThroughput: (4 * 1024 * 1024) / 8,
  })

  const resources = []
  page.on('response', (r) => {
    const u = r.url()
    if (u.startsWith(BASE)) {
      resources.push({
        path: u.slice(BASE.length).split('?')[0],
        bytes: Number(r.headers()['content-length'] || 0),
      })
    }
  })

  const t0 = Date.now()
  await page.goto(BASE + '/about', { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(
    () => document.querySelectorAll('h1').length > 0,
    null,
    { timeout: 20000 },
  ).catch(() => {})
  const tBody = Date.now() - t0

  await page.waitForFunction(
    () => document.querySelector('.bust-stage__preview .bust-plate')?.dataset.mode === 'live',
    null,
    { timeout: 20000 },
  ).catch(() => {})
  const tPreview = Date.now() - t0

  await page.waitForFunction(
    () => ['live', 'static'].includes(
      document.querySelector('.bust-stage__3d .bust-plate')?.dataset.mode || '',
    ),
    null,
    { timeout: 20000 },
  ).catch(() => {})
  const tLive = Date.now() - t0

  const state = await page.evaluate(() => ({
    previewMode: document.querySelector('.bust-stage__preview .bust-plate')?.dataset.mode ?? 'gone',
    threeMode: document.querySelector('.bust-stage__3d .bust-plate')?.dataset.mode ?? 'none',
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
  }))

  const total = resources.reduce((s, r) => s + r.bytes, 0)
  const tPreviewAfterBody = tPreview - tBody
  console.log(`\n[${label}] 正文 ${tBody} ms → 首帧半调 ${tPreview} ms（正文后 ${tPreviewAfterBody} ms）→ 3D 就绪 ${tLive} ms / ${resources.length} 请求 / ${(total / 1024).toFixed(0)} KB`)
  for (const r of resources.slice().sort((a, b) => b.bytes - a.bytes).slice(0, 8)) {
    console.log(`    ${(r.bytes / 1024).toFixed(0).padStart(5)} KB  ${r.path}`)
  }

  tPreviewAfterBody <= 300
    ? ok(`[${label}] 正文出现后半调帧 ${tPreviewAfterBody} ms ≤ 300 ms`)
    : bad(`[${label}] 正文出现后半调帧 ${tPreviewAfterBody} ms > 300 ms`)


  tLive <= 1600
    ? ok(`[${label}] 3D 就绪 ${tLive} ms ≤ 1.6 s`)
    : bad(`[${label}] 3D 就绪 ${tLive} ms > 1.6 s`)
  state.scrollW <= state.clientW + 1
    ? ok(`[${label}] 无横向溢出`)
    : bad(`[${label}] 横向溢出 ${state.scrollW} > ${state.clientW}`)
  errors.length === 0
    ? ok(`[${label}] 控制台零报错`)
    : bad(`[${label}] 控制台报错: ${errors.join(' | ')}`)

  await ctx.close()
  return { tPreview, tLive, total, resources }
}

const desktop = await run({ width: 1440, height: 900 }, '1440')
await run({ width: 375, height: 812 }, '375')

console.log('\n=== 汇总 ===')
console.log(`首次访问传输量 ${(desktop.total / 1024 / 1024).toFixed(2)} MB，请求 ${desktop.resources.length} 个`)
console.log(fails.length ? `=== FAIL: ${fails.length} ===` : '=== ALL PASS ===')

await browser.close()
await server.httpServer.close()
process.exitCode = fails.length ? 1 : 0
