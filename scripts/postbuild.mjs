import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const DIST = join(ROOT, 'dist')
const PLACEHOLDER = 'https://yudi.example.com'

function readEnv() {
  const out = {}
  const f = join(ROOT, '.env')
  if (!existsSync(f)) return out
  for (const line of readFileSync(f, 'utf-8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z][A-Z0-9_]*)=(.*)$/)
    if (m) out[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
  }
  return out
}

const env = readEnv()
const site = (env.VITE_SITE_URL || PLACEHOLDER).replace(/\/$/, '')
const base = (env.VITE_BASE || '/').replace(/\/$/, '')
// GitHub Pages 子路径部署时 VITE_SITE_URL 已含 /yudi-site，避免与 VITE_BASE 重复拼接
const sitePrefix = base && !site.endsWith(base) ? `${site}${base}` : site

const configured = site !== PLACEHOLDER
if (!configured) {
  console.warn('[postbuild] VITE_SITE_URL 仍为占位域名，产物可用于本地验证；上线前必须在 .env 填入正式域名。')
}

for (const name of ['robots.txt', 'sitemap.xml']) {
  const f = join(DIST, name)
  if (!existsSync(f)) continue
  const html = readFileSync(f, 'utf-8')
  writeFileSync(f, html.replaceAll(PLACEHOLDER, site))
  console.log(`[postbuild] ${name} 域名已注入 ${site}`)
}

const indexFile = join(DIST, 'index.html')
let indexHtml = readFileSync(indexFile, 'utf-8').replaceAll(PLACEHOLDER, site)
writeFileSync(indexFile, indexHtml)

const routesSrc = readFileSync(join(ROOT, 'src/data/routes.ts'), 'utf-8')
const siteName = (routesSrc.match(/SITE_NAME\s*=\s*'([^']+)'/) || [])[1] || '余地 YUDAVID'

const interp = (s) => s.replaceAll('${SITE_NAME}', siteName)
const metaPages = []
const routeBlock = routesSrc.slice(routesSrc.indexOf('export const routeMeta'), routesSrc.indexOf('/** 文章路由'))
for (const m of routeBlock.matchAll(/path:\s*'([^']+)'[\s\S]*?title:\s*`([^`]+)`[\s\S]*?description:\s*`([^`]+)`/g)) {
  metaPages.push({ path: m[1], title: interp(m[2]), description: interp(m[3]), main: true })
}
const journalSrc = readFileSync(join(ROOT, 'src/data/journal.ts'), 'utf-8')
const titleMap = {}
for (const m of journalSrc.matchAll(/slug:\s*'([^']+)',\s*\n\s*title:\s*'([^']+)'/g)) titleMap[m[1]] = m[2]
const homeDesc = interp((routeBlock.match(/description:\s*`([^`]+)`/) || [])[1] || '')
for (const [slug, title] of Object.entries(titleMap)) {
  metaPages.push({ path: `/journal/${slug}/`, title: `${title} · ${siteName}`, description: `${title}。${homeDesc}`, main: false })
}
for (const [file, prefix] of [['code.ts', '/code/'], ['reading.ts', '/reading/']]) {
  const src = readFileSync(join(ROOT, 'src/data', file), 'utf-8')
  for (const m of src.matchAll(/slug:\s*'([^']+)',\s*\n\s*title:\s*'([^']+)'/g)) {
    metaPages.push({
      path: `${prefix}${m[1]}/`,
      title: `${m[2]} · ${siteName}`,
      description: `${m[2]}。${homeDesc}`,
      main: false,
    })
  }
}

const kbDir = join(ROOT, 'public/kb')
const kbIndexFile = join(kbDir, 'index.json')
if (existsSync(kbIndexFile)) {
  const kbIndex = JSON.parse(readFileSync(kbIndexFile, 'utf-8'))
  const trim = (text, size) => {
    const flat = (text || '').replace(/\s+/g, ' ').trim()
    return flat.length > size ? `${flat.slice(0, size)}…` : flat
  }
  for (const lib of kbIndex.libraries) {
    const libFile = join(kbDir, `${lib.slug}.json`)
    if (!existsSync(libFile)) continue
    const libData = JSON.parse(readFileSync(libFile, 'utf-8'))
    const libName = libData.name || lib.slug
    const libDesc = trim(libData.summary, 110) || `${libName} 知识库的全部文档。`
    metaPages.push({ path: `/knowledge/${lib.slug}/`, title: `${libName} · ${siteName}`, description: libDesc, main: false })
    for (const doc of libData.docs || []) {
      metaPages.push({
        path: `/knowledge/${lib.slug}/${doc.slug}/`,
        title: `${doc.title} · ${libName} · ${siteName}`,
        description: trim(`${doc.title}，出自知识库「${libName}」。`, 110),
        main: false,
      })
    }
  }
  console.log(`[postbuild] 知识库静态入口已排入 ${kbIndex.libraries.length} 个库`)
}

function injectMeta(html, { path, title, description }) {

  const canonical = `${sitePrefix}${path}`
  const ogUrl = canonical
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${description}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${ogUrl}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${title}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${description}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${title}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${description}" />`)
}

for (const page of metaPages) {
  if (page.path === '/') continue
  const dir = join(DIST, page.path.replace(/^\//, ''))
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), injectMeta(indexHtml, page))
}
console.log(`[postbuild] 已生成 ${metaPages.length - 1} 份路由专属 meta HTML（canonical/og 独立）`)

const notFoundFile = join(DIST, '404.html')
copyFileSync(indexFile, notFoundFile)
const notFoundHtml = readFileSync(notFoundFile, 'utf-8')
writeFileSync(notFoundFile, notFoundHtml.replace(/<head>/, '<head>\n    <meta name="robots" content="noindex,nofollow" />'))
console.log('[postbuild] dist/404.html 已生成（noindex）')

const leftovers = []
const KB_CONTENT_DIR = join(DIST, 'kb')
const walk = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name)
    if (e.isDirectory()) {
      if (p === KB_CONTENT_DIR) continue
      walk(p)
    } else if (/\.(html|xml|txt|json)$/.test(e.name) && readFileSync(p, 'utf-8').includes(PLACEHOLDER)) leftovers.push(p)
  }
}
walk(DIST)
if (leftovers.length) {
  console.error(`[postbuild] 产物仍含占位域名 ${leftovers.length} 处，上线会发不出去：`)
  leftovers.slice(0, 5).forEach((p) => console.error('  ' + p))
  process.exit(1)
}
console.log('[postbuild] 占位域名零残留，通过')
