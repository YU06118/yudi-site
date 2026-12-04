import { preview } from 'vite'
import { chromium } from 'playwright'

const BASE = 'http://127.0.0.1:4173'
const server = await preview({ preview: { host: '127.0.0.1', port: 4173, strictPort: true } })

const fails = []
const ok = (m) => console.log('PASS  ' + m)
const bad = (m) => { fails.push(m); console.log('FAIL  ' + m) }

const routes = [
  '/', '/study/', '/code/', '/reading/', '/campus/',
  '/journal/', '/journal/first-network-topology/',
  '/identity/', '/about/', '/lab/', '/archive/', '/no-such-page/',
  '/code/snippet/',
  '/code/snake/', '/code/cli-ledger/', '/code/personal-site/',
  '/code/pta-practice/', '/code/hcia-lab/',
  '/reading/three-body/', '/reading/ball-lightning/', '/reading/foundation/',
  '/reading/2001-space-odyssey/', '/reading/dune/', '/reading/the-martian/',
]

let browser
try {
  browser = await chromium.launch({ headless: true })
} catch {

  browser = await chromium.launch({ headless: true, channel: 'msedge' })
}

for (const vp of [
  { n: '375', w: 375, h: 812 },
  { n: '768', w: 768, h: 1024 },
  { n: '1440', w: 1440, h: 900 },
]) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } })
  const page = await ctx.newPage()

  for (const route of routes) {
    const netErrors = []
    page.removeAllListeners('response')
    page.on('response', (r) => { if (r.status() >= 400) netErrors.push(`${r.status()} ${r.url()}`) })

    await page.goto(BASE + route, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1500)

    const r = await page.evaluate(() => ({
      h1: document.querySelectorAll('h1').length,
      textLen: (document.querySelector('#root')?.textContent || '').trim().length,
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,

      hidden: [...document.querySelectorAll('.reveal')].filter((e) => {
        const b = e.getBoundingClientRect()
        const inView = b.top < window.innerHeight - 20 && b.bottom > 0
        return inView && !e.classList.contains('is-visible')
      }).length,
    }))

    const tag = `[${vp.n}] ${route}`
    if (netErrors.length) bad(`${tag} 资源失败: ${netErrors.join(' | ')}`)
    if (r.textLen < 50) bad(`${tag} 页面无内容（#root 文本长度 ${r.textLen}）`)
    if (r.h1 !== 1) bad(`${tag} h1 数量 = ${r.h1}`)
    if (r.sw > r.cw + 1) bad(`${tag} 横向溢出 ${r.sw} > ${r.cw}`)
    if (r.hidden > 0) bad(`${tag} 有 ${r.hidden} 个 .reveal 仍隐藏`)
    if (!netErrors.length && r.textLen >= 50 && r.h1 === 1 && r.sw <= r.cw + 1 && r.hidden === 0) ok(tag)
  }
  await ctx.close()
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  const nums = await page.$$eval('.home-nav__no', (els) => els.map((e) => e.textContent.trim()))
  const want = ['02', '03', '04', '05', '06', '07', '08', '09', '10']
  JSON.stringify(nums) === JSON.stringify(want)
    ? ok('[编号] 首页目录 02–10（档案独立成项）')
    : bad(`[编号] 首页目录 = ${nums.join(',')}`)

  const navLinks = await page.$$eval('.masthead__nav a', (els) => els.map((e) => e.getAttribute('href')))
  navLinks.includes('/archive/') ? ok('[导航] 页头含档案入口') : bad('[导航] 页头缺少档案入口')
  const homeLinks = await page.$$eval('.home-nav a', (els) => els.map((e) => e.getAttribute('href')))
  homeLinks.includes('/archive/') ? ok('[导航] 首页目录含档案入口') : bad('[导航] 首页目录缺少档案入口')
  await ctx.close()
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  for (const [route, want] of [['/identity/', '07'], ['/about/', '08'], ['/study/', '02']]) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' })
    const label = await page.$eval('.page-head .label', (e) => e.textContent.trim())
    label.startsWith(want) ? ok(`[编号] ${route} = ${label}`) : bad(`[编号] ${route} = ${label}，应为 ${want}`)
  }
  await ctx.close()
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  for (const [route, want] of [['/about/', '关于 · 余地 YUDAVID'], ['/code/snippet/', '这段代码我盯了很久 · 余地 YUDAVID']]) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' })
    const title = await page.title()
    title === want ? ok(`[尾斜杠] ${route} 标题正确`) : bad(`[尾斜杠] ${route} 标题=${title}，应为 ${want}`)
  }
  await ctx.close()
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  const cases = [
    ['/code/snake/', '贪吃蛇'],
    ['/code/cli-ledger/', '命令行记账本'],
    ['/code/personal-site/', '这个个人站'],
    ['/code/pta-practice/', 'PTA 练习记录'],
    ['/code/hcia-lab/', 'HCIA 拓扑实验'],
    ['/code/snippet/', '这段代码我盯了很久'],
    ['/reading/three-body/', '三体'],
    ['/reading/ball-lightning/', '球状闪电'],
    ['/reading/foundation/', '基地'],
    ['/reading/2001-space-odyssey/', '2001 太空漫游'],
    ['/reading/dune/', '沙丘'],
    ['/reading/the-martian/', '火星救援'],
  ]
  let wrong = []
  for (const [href, title] of cases) {

    await page.goto(BASE + href.split('/').slice(0, 2).join('/'), { waitUntil: 'networkidle' })
    const card = page.locator(`a[href="${href}"]`).first()
    if (await card.count()) {
      await card.click()
    } else {

      await page.evaluate((h) => {
        const a = document.createElement('a')
        a.href = h
        a.textContent = 'probe'
        a.style.cssText = 'position:fixed;top:0;left:0;z-index:99999'
        document.body.appendChild(a)
      }, href)
      await page.click('a[href="' + href + '"]')
      await page.evaluate(() => document.querySelectorAll('a').forEach((a) => {
        if (a.textContent === 'probe') a.remove()
      }))
    }
    await page.waitForTimeout(150)
    const t = await page.title()
    if (t !== `${title} · 余地 YUDAVID`) wrong.push(`${href} → ${t}`)
  }
  wrong.length === 0
    ? ok('[标题] 12 条详情路由 SPA 内跳转标题正确')
    : bad(`[标题] 异常：${wrong.join(' | ')}`)
  await ctx.close()
}

{
  const ctx = await browser.newContext()
  const page = await ctx.newPage()
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  const desc = await page.$eval('meta[name="description"]', (e) => e.content.trim())
  desc === '大一学生 TDavid 的个人站。学网络和 C 语言，课下写点代码、读点科幻。'
    ? ok('[meta] 首页描述为新文案')
    : bad(`[meta] 首页描述异常：${desc}`)
  await ctx.close()
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await page.goto(BASE + '/about/', { waitUntil: 'networkidle' })
  const links = await page.$$eval('.tool-list__name', (els) => els.map((e) => ({
    name: (e.firstChild?.textContent || '').trim(),
    href: e.getAttribute('href'),
    target: e.getAttribute('target'),
    rel: e.getAttribute('rel') || '',
  })))
  const expected = {
    'VS Code': 'https://code.visualstudio.com/',
    Git: 'https://git-scm.com/',
    Obsidian: 'https://obsidian.md/',
    Vite: 'https://vite.dev/',
  }
  const wrong = links.filter(
    (l) => expected[l.name] !== l.href || l.target !== '_blank' || !l.rel.includes('noopener'),
  )
  links.length === 4 && wrong.length === 0
    ? ok('[工具] 4 个工具链接指向官网并安全新开')
    : bad(`[工具] 链接异常：${JSON.stringify(wrong)}（共 ${links.length} 个）`)
  await ctx.close()
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', (e) => errs.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()) })
  await page.goto(BASE + '/lab/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)

  const label = await page.$eval('.page-head .label', (e) => e.textContent.trim())
  label.startsWith('09') ? ok(`[实验] 页头编号 ${label}`) : bad(`[实验] 页头编号异常 ${label}`)

  const repos = await page.$$eval('.lab-repo', (els) => els.map((e) => ({
    href: e.getAttribute('href'), target: e.getAttribute('target'), rel: e.getAttribute('rel') || '',
  })))
  repos.length === 1 && repos[0].href === 'https://github.com/YU06118/jianji' &&
    repos[0].target === '_blank' && repos[0].rel.includes('noopener')
    ? ok('[实验] GitHub 仓库链接正确并安全新开')
    : bad(`[实验] GitHub 链接异常：${JSON.stringify(repos)}`)


  const ink = (sel) => page.evaluate((s) => {
    const cv = document.querySelector(s)
    if (!cv) return -1
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data
    let n = 0
    for (let i = 3; i < d.length; i += 160) if (d[i] > 6) n++
    return n
  }, sel)

  const particleInk = await ink('.lab-particle')
  particleInk > 15 ? ok(`[实验] 粒子场已绘制 (${particleInk})`) : bad(`[实验] 粒子场空白 (${particleInk})`)

  const posterInk = await ink('.lab-poster')
  posterInk > 100 ? ok(`[实验] 海报已生成 (${posterInk})`) : bad(`[实验] 海报空白 (${posterInk})`)

  const seedText = () => page.$eval('.lab-studio figcaption', (e) => e.textContent.trim())
  const seedBefore = await seedText()
  await page.click('.lab-studio .lab-chips:first-of-type .lab-chip:nth-child(2)')
  await page.waitForTimeout(200)
  const activeStyle = await page.$eval('.lab-studio .lab-chips:first-of-type .lab-chip.is-active', (e) => e.textContent.trim())
  activeStyle === '同心' ? ok('[实验] 构图切换生效') : bad(`[实验] 构图切换失败：${activeStyle}`)

  await page.click('.lab-actions .lab-btn--primary')
  await page.waitForTimeout(250)
  const seedAfter = await seedText()
  seedBefore !== seedAfter ? ok('[实验] 换一张更新种子') : bad('[实验] 海报 seed 未更新')


  for (let i = 0; i < 3; i++) {
    await page.locator('.lab-chapter').nth(i).scrollIntoViewIfNeeded()
    await page.waitForTimeout(750)
  }
  const vizInk = await page.evaluate(() => {
    const cv = [...document.querySelectorAll('.lab-viz')].pop()
    if (!cv) return -1
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data
    let n = 0
    for (let i = 3; i < d.length; i += 160) if (d[i] > 6) n++
    return n
  })
  vizInk > 15 ? ok(`[实验] 章节画布已绘制 (${vizInk})`) : bad(`[实验] 章节画布空白 (${vizInk})`)

  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  bg === 'rgb(234, 228, 223)' ? ok(`[实验] 配色沿用主站纸底 ${bg}`) : bad(`[实验] 背景色异常 ${bg}`)

  errs.length === 0 ? ok('[实验] 无控制台错误') : bad(`[实验] 控制台错误：${errs.slice(0, 2).join(' | ')}`)
  await ctx.close()
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', (e) => errs.push(String(e)))
  await page.goto(BASE + '/archive/', { waitUntil: 'networkidle' })

  const label = await page.$eval('.page-head .label', (e) => e.textContent.trim())
  label.startsWith('10') ? ok(`[档案] 页头编号 ${label}`) : bad(`[档案] 页头编号异常 ${label}`)

  const ticks = await page.$$eval('.archive-scale__tick', (els) => els.length)
  ticks === 26 ? ok(`[档案] 26 根版本刻度`) : bad(`[档案] 刻度数 ${ticks}`)

  const frames = await page.$$eval('.archive-frame', (els) => els.length)
  frames === 26 ? ok('[档案] 26 个版本全部可展开') : bad(`[档案] 档案数 ${frames}，应为 26`)


  const notes = await page.$$eval('.versions-note', (els) => els.map((e) => e.textContent))
  const badges = await page.$$eval('.archive-frame__badge', (els) => els.length)
  notes.some((t) => t.includes('复原') || t.includes('重做')) && badges === 0
    ? ok('[档案] 页头一处总说明，卡片无重复徽标')
    : bad(`[档案] 说明/徽标异常：notes=${notes.length} badges=${badges}`)


  const previewHidden = await page.$$eval('.archive-frame__preview', (els) => els.filter((e) => e.hidden).length)
  previewHidden === 0 ? ok('[档案] 未展开时预览占位可见') : bad(`[档案] 预览占位异常 ${previewHidden}`)


  const itemCount = await page.$$eval('.archive-item', (els) => els.length)
  const missing = await page.$$eval('.archive-item', (els) =>
    els.filter((e) => !e.querySelector('.archive-frame__toggle')).map((e) => e.id))
  itemCount === 26 && missing.length === 0
    ? ok('[档案] 26 个版本项均有打开入口')
    : bad(`[档案] 缺少入口的版本：${missing.join(',') || `条目数 ${itemCount}`}`)


  const preReqs = []
  page.on('request', (r) => { if (r.url().includes('/archive/')) preReqs.push(r.url()) })
  await page.waitForTimeout(300)
  preReqs.length === 0
    ? ok('[档案] 未展开时无子档案请求')
    : bad(`[档案] 未展开即请求 ${preReqs.length} 个子档案`)


  await page.locator('.archive-frame__toggle').first().click()
  await page.waitForTimeout(400)
  const open1 = await page.$$eval('.archive-frame__panel iframe', (els) => els.map((e) => e.getAttribute('src')))
  open1.length === 1 && open1[0].includes('/archive/v0-1/index.html')
    ? ok('[档案] 最早一版可打开，单 iframe 展开且 src 正确')
    : bad(`[档案] iframe 异常 ${JSON.stringify(open1)}`)

  const hiddenAfterOpen = await page.$$eval('.archive-frame__preview', (els) => els.filter((e) => e.hidden).length)
  hiddenAfterOpen === 1 ? ok('[档案] 展开时当前卡片预览隐藏，其余保留')
    : bad(`[档案] 展开后隐藏数 ${hiddenAfterOpen}，应为 1`)

  const expanded = await page.$eval('.archive-frame__toggle', (e) => e.getAttribute('aria-expanded'))
  expanded === 'true' ? ok('[档案] aria-expanded 已更新') : bad(`[档案] aria-expanded=${expanded}`)


  await page.locator('.archive-frame__toggle').nth(1).click()
  await page.waitForTimeout(400)
  const open2 = await page.$$eval('.archive-frame__panel iframe', (els) => els.map((e) => e.getAttribute('src')))
  open2.length === 1 && open2[0].includes('/archive/v0-2/index.html')
    ? ok('[档案] 打开第二条时第一条自动收起')
    : bad(`[档案] 多 iframe 或切换失败 ${JSON.stringify(open2)}`)


  await page.goto(BASE + '/archive/', { waitUntil: 'networkidle' })
  await page.locator('#version-4\\.6 .archive-frame__toggle').click()
  await page.waitForTimeout(400)
  const frameEl = await page.$('.archive-frame__panel iframe')
  const frame = await frameEl.contentFrame()
  const navTargets = await frame.$$eval('nav a', (els) => els.map((e) => ({ href: e.getAttribute('href'), text: e.textContent.trim() })))
  navTargets.length === 7
    ? ok('[档案] 4.6 快照导航为 7 个真链接')
    : bad(`[档案] 4.6 导航链接数 ${navTargets.length}`)
  let navFail = 0
  for (const t of navTargets) {
    await frame.click(`nav a[href="${t.href}"]`)
    await page.waitForTimeout(150)
    const after = frame.url()
    const h1 = await frame.$eval('h1', (e) => e.textContent.trim())
    const hasBody = await frame.$$eval('p', (els) => els.filter((e) => e.textContent.trim().length > 8).length)

    const urlOk = after.endsWith('/' + t.href) || (t.href === 'index.html' && after.endsWith('/index.html'))
    const titleOk = t.href === 'index.html' ? h1.length > 0 : h1 === t.text
    if (!urlOk || !titleOk || hasBody < 1) {
      navFail++
      bad(`[档案] 4.6 导航「${t.text}」点不开：url=${after} h1=${h1} 段落=${hasBody}`)
    }
  }
  navFail === 0 ? ok('[档案] 4.6 快照 7 个导航全部可点开、正文非空') : null


  const slugs = ['v0-1', 'v0-2', 'v0-3', 'v0-25', 'v0-4', 'v0-5', 'v0-6', 'v1-0',
    'v1-2', 'v1-4', 'v1-5', 'v1-8', 'v2-0', 'v2-2', 'v2-5', 'v3-0',
    'v3-2', 'v3-4', 'v3-6', 'v4-0', 'v4-1', 'v4-2', 'v4-3', 'v4-4', 'v4-5', 'v4-6']
  const c2 = await browser.newContext()
  for (const s of slugs) {
    const resp = await c2.request.get(`${BASE}/archive/${s}/index.html`)
    const body = await resp.text()
    const ct = resp.headers()['content-type'] || ''
    resp.status() === 200 && ct.includes('text/html') && body.includes('robots') && !body.includes('id="root"')
      ? ok(`[档案] /archive/${s} 返回独立 HTML`)
      : bad(`[档案] /archive/${s} 异常 status=${resp.status()} ct=${ct}`)
  }
  await c2.close()

  errs.length === 0 ? ok('[档案] 无控制台错误') : bad(`[档案] 控制台错误 ${errs.slice(0, 2).join(' | ')}`)
  await ctx.close()


  const ctx3 = await browser.newContext()
  const sitemapText = await (await ctx3.request.get(BASE + '/sitemap.xml')).text()
  !sitemapText.includes('/archive/v')
    ? ok('[档案] sitemap 不含子档案')
    : bad('[档案] sitemap 混入了子档案')
  await ctx3.close()
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()

  await page.goto(BASE + '/code/', { waitUntil: 'networkidle' })
  const workLinks = await page.$$eval('.work-card__title a', (els) =>
    els.map((e) => e.getAttribute('href') || ''))
  workLinks.length === 5 && workLinks.every((h) => h.startsWith('/code/'))
    ? ok('[作品] 5 张卡片都指向详情页')
    : bad(`[作品] 卡片链接异常：${JSON.stringify(workLinks)}`)

  const snippetHref = await page.$eval('.snippet-link', (e) => e.getAttribute('href') || '')
  snippetHref === '/code/snippet/'
    ? ok('[片段] 代码片段可点击')
    : bad(`[片段] href = ${snippetHref}`)

  for (const href of [...workLinks, snippetHref]) {
    await page.goto(BASE + href, { waitUntil: 'networkidle' })
    const r = await page.evaluate(() => ({
      paras: document.querySelectorAll('.article-body p').length,
      code: (document.querySelector('.article-code pre')?.textContent || '').length,
      h1: document.querySelectorAll('h1').length,
    }))
    r.h1 === 1 && r.paras >= 3 && r.code > 80
      ? ok(`[作品] ${href} 正文 ${r.paras} 段 / 代码 ${r.code} 字符`)
      : bad(`[作品] ${href} 内容不完整：h1=${r.h1} 段=${r.paras} 代码=${r.code}`)
  }

  await page.goto(BASE + '/reading/', { waitUntil: 'networkidle' })
  const bookLinks = await page.$$eval('.book-card__title a', (els) =>
    els.map((e) => e.getAttribute('href') || ''))
  bookLinks.length === 6 && bookLinks.every((h) => h.startsWith('/reading/'))
    ? ok('[书架] 6 张书卡都指向详情页')
    : bad(`[书架] 书卡链接异常：${JSON.stringify(bookLinks)}`)
  for (const href of bookLinks) {
    await page.goto(BASE + href, { waitUntil: 'networkidle' })
    const r = await page.evaluate(() => ({
      paras: document.querySelectorAll('.article-body p').length,
      h1: document.querySelectorAll('h1').length,
    }))
    r.h1 === 1 && r.paras >= 4
      ? ok(`[书架] ${href} 正文 ${r.paras} 段`)
      : bad(`[书架] ${href} 内容不完整：h1=${r.h1} 段=${r.paras}`)
  }

  for (const route of ['/code', '/reading']) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' })
    const empty = await page.$$eval('a[href]', (els) => els
      .map((e) => e.getAttribute('href') || '')
      .filter((h) => !h || h === '#' || h.startsWith('javascript:')))
    empty.length === 0
      ? ok(`[链接] ${route} 无空链接`)
      : bad(`[链接] ${route} 空链接：${empty.join(', ')}`)
  }
  await ctx.close()
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1200 } })
  const page = await ctx.newPage()
  await page.goto(BASE + '/no-such-page/', { waitUntil: 'networkidle' })
  const m = await page.evaluate(() => {
    const f = document.querySelector('.footer')?.getBoundingClientRect()
    return { bottom: Math.round(f?.bottom || 0), vh: innerHeight, docH: document.documentElement.scrollHeight }
  })
  m.bottom >= m.vh - 2 && m.docH <= m.vh + 2
    ? ok('[页脚] 404 页脚贴底')
    : bad(`[页脚] footer bottom=${m.bottom}, viewport=${m.vh}, docH=${m.docH}`)
  await ctx.close()
}

{
  const ctx = await browser.newContext()
  const page = await ctx.newPage()
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  const meta = await page.evaluate(() => ({
    ogUrl: document.querySelector('meta[property="og:url"]')?.content || '',
    ogImg: document.querySelector('meta[property="og:image"]')?.content || '',
    canonical: document.querySelector('link[rel="canonical"]')?.href || '',
    icon: document.querySelector('link[rel="icon"]')?.getAttribute('href') || '',
  }))
  meta.ogUrl.startsWith('http') ? ok('[meta] og:url 绝对地址') : bad(`[meta] og:url = ${meta.ogUrl}`)
  meta.ogImg.startsWith('http') ? ok('[meta] og:image 绝对地址') : bad(`[meta] og:image = ${meta.ogImg}`)
  meta.canonical.startsWith('http') ? ok('[meta] canonical 存在') : bad('[meta] 缺 canonical')
  meta.icon.includes('favicon') ? ok('[meta] favicon 已声明') : bad('[meta] 缺 favicon link')

  const ld = await page.evaluate(() => {
    const el = document.querySelector('script[type="application/ld+json"]')
    if (!el) return null
    try { return JSON.parse(el.textContent) } catch { return null }
  })
  ld && (ld['@graph'] || []).some((x) => x['@type'] === 'WebSite') && ld['@graph'].some((x) => x['@type'] === 'Person')
    ? ok('[meta] JSON-LD 含 WebSite 与 Person')
    : bad('[meta] JSON-LD 缺失或类型不全')

  for (const p of ['/favicon.svg', '/robots.txt', '/sitemap.xml']) {
    const resp = await ctx.request.get(BASE + p)
    resp.status() === 200 ? ok(`[静态] ${p}`) : bad(`[静态] ${p} = ${resp.status()}`)
  }
  await ctx.close()
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', (e) => errs.push(String(e)))
  await page.goto(BASE + '/identity/', { waitUntil: 'networkidle' })
  const stage = page.locator('.draw-square__stage')
  const tabbable = await stage.evaluate((e) => e.tabIndex >= 0 && e.getAttribute('role') === 'button' && !!e.getAttribute('aria-label'))
  tabbable ? ok('[无障碍] 画方框舞台可聚焦且有 role/label') : bad('[无障碍] 画方框舞台不可聚焦')

  await stage.focus()
  await page.keyboard.press('Enter')
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight')
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  const kb = await page.evaluate(() => {
    const b = document.querySelector('.draw-square__box')
    const c = document.querySelector('.draw-square__caption')
    if (!b || !c) return null
    return { w: parseFloat(b.style.width), h: parseFloat(b.style.height), valid: b.classList.contains('is-valid'), caption: c.textContent.trim() }
  })
  kb && kb.valid && kb.w >= 60 && kb.h >= 48 && kb.caption.includes('方框')
    ? ok(`[无障碍] 键盘画出 ${Math.round(kb.w)}×${Math.round(kb.h)} 方框`)
    : bad(`[无障碍] 键盘画方框失败 ${JSON.stringify(kb)}`)

  await page.keyboard.press('Escape')
  const cleared = await page.$$eval('.draw-square__box', (els) => els.length === 0)
  cleared ? ok('[无障碍] Esc 清空方框') : bad('[无障碍] Esc 未清空')
  errs.length === 0 ? ok('[无障碍] 无控制台错误') : bad(`[无障碍] 控制台错误 ${errs.slice(0, 2).join(' | ')}`)
  await ctx.close()
}

{
  const ctx = await browser.newContext()
  const page = await ctx.newPage()
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  const imgAttrs = await page.$$eval('img', (els) => els.map((e) => ({ src: e.getAttribute('src'), w: e.getAttribute('width'), h: e.getAttribute('height') })))
  const missing = imgAttrs.filter((x) => !x.w || !x.h)
  missing.length === 0 ? ok(`[CLS] ${imgAttrs.length} 张图片均有 width/height`) : bad(`[CLS] 缺尺寸图片 ${JSON.stringify(missing.slice(0, 3))}`)
  await ctx.close()
}

await browser.close()
await new Promise((resolve) => server.httpServer.close(resolve))

console.log(fails.length === 0 ? '\n=== ALL PASS ===' : `\n=== FAIL: ${fails.length} ===`)
process.exit(fails.length === 0 ? 0 : 1)
