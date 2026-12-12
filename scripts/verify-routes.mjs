import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = process.cwd()
const DIST = join(ROOT, 'dist')
const fails = []
const norm = (p) => (p === '/' ? '/' : p.replace(/\/+$/, ''))
const siteSrc = readFileSync(join(ROOT, 'src/data/site.ts'), 'utf-8')
const routesSrc = readFileSync(join(ROOT, 'src/data/routes.ts'), 'utf-8')
const envText = existsSync(join(ROOT, '.env')) ? readFileSync(join(ROOT, '.env'), 'utf-8') : ''
const siteUrl = (envText.match(/VITE_SITE_URL=(.+)/) || [])[1]?.trim()

for (const [name, src] of [['site.ts', siteSrc], ['routes.ts', routesSrc]]) {
  for (const m of src.matchAll(/path: '([^']+)'/g)) {
    if (norm(m[1]) !== '/' && !m[1].endsWith('/')) fails.push(`${name} 缺尾斜杠: ${m[1]}`)
  }
}

const paths = [...routesSrc.matchAll(/path: '([^']+)'/g)].map((m) => m[1])
for (const p of paths) {
  if (p === '/') continue
  const rel = p.replace(/^\//, '').replace(/\/$/, '')
  if (!existsSync(join(DIST, rel, 'index.html'))) fails.push(`缺目录产物: ${rel}/index.html`)
}

const KB_CONTENT_DIR = join(DIST, 'kb')
const walk = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const f = join(d, e.name)
    if (e.isDirectory()) {
      if (f === KB_CONTENT_DIR) continue
      walk(f)
    } else if (/\.(html|xml|txt|json)$/.test(e.name) && readFileSync(f, 'utf-8').includes('yudi.example.com'))
      fails.push(`占位域名残留: ${f}`)
  }
}
walk(DIST)

const versionsSrc = readFileSync(join(ROOT, 'src/data/versions.ts'), 'utf-8')
const versionCount = [...versionsSrc.matchAll(/\{ version: '[^']+', date:/g)].length
const archDir = join(DIST, 'archive')
const arch = readdirSync(archDir, { withFileTypes: true }).filter((e) => e.isDirectory() && e.name !== '_shared')
if (arch.length !== versionCount) fails.push(`档案版本数应为 ${versionCount}，实际 ${arch.length}`)
let archivePages = 0
for (const d of arch) {
  const dir = join(archDir, d.name)
  const files = readdirSync(dir).filter((f) => f.endsWith('.html'))
  archivePages += files.length
  for (const file of files) {
    const html = readFileSync(join(dir, file), 'utf-8')
    if (!/name="robots" content="noindex/.test(html)) fails.push(`档案缺 noindex: ${d.name}/${file}`)
    if (/(href|src)="\//.test(html)) fails.push(`档案含绝对路径: ${d.name}/${file}`)
    if (!html.includes('../_shared/alegreya-latin.woff2')) fails.push(`档案字体未走共享: ${d.name}/${file}`)

    for (const m of html.matchAll(/<nav>([\s\S]*?)<\/nav>/g)) {
      for (const a of m[1].matchAll(/href="([^"]+)"/g)) {
        const target = a[1]
        if (target.startsWith('http') || target.startsWith('/')) {
          fails.push(`档案导航外链: ${d.name}/${file} → ${target}`)
        } else if (!existsSync(join(dir, target))) {
          fails.push(`档案导航死链: ${d.name}/${file} → ${target}`)
        }
      }
    }
  }
}

if (siteUrl) {
  for (const p of paths) {
    const file = p === '/' ? join(DIST, 'index.html') : join(DIST, p.replace(/^\//, ''), 'index.html')
    const want = `${siteUrl}${p === '/' ? '/' : p}`
    if (!readFileSync(file, 'utf-8').includes(`rel="canonical" href="${want}"`)) fails.push(`canonical 不符: ${p} 期望 ${want}`)
  }
} else {
  fails.push('.env 缺 VITE_SITE_URL，无法校验 canonical')
}

const pagesDir = join(ROOT, 'src')
const walkSrc = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const f = join(d, e.name)
    if (e.isDirectory()) walkSrc(f)
    else if (/\.tsx?$/.test(e.name)) {
      const s = readFileSync(f, 'utf-8')
      const bad = s.match(/to="\/[a-z-]+"/g) || []
      if (bad.length) fails.push(`站内链接缺尾斜杠: ${e.name} ${bad.join(' ')}`)
    }
  }
}
walkSrc(pagesDir)

const homeHtml = readFileSync(join(DIST, 'index.html'), 'utf-8')
if (!homeHtml.includes('application/ld+json')) fails.push('首页缺 JSON-LD')
else {
  try {
    const ld = JSON.parse(homeHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
    const types = (ld['@graph'] || []).map((x) => x['@type'])
    if (!types.includes('WebSite') || !types.includes('Person')) fails.push(`JSON-LD 类型不全: ${types.join(',')}`)
  } catch (e) {
    fails.push(`JSON-LD 无法解析: ${e.message}`)
  }
}
if (!readFileSync(join(DIST, '404.html'), 'utf-8').includes('noindex')) fails.push('404.html 缺 noindex')

if (fails.length) {
  console.error(`✗ ${fails.length} 项未通过`)
  fails.forEach((f) => console.error('  ' + f))
  process.exit(1)
}
console.log(`✓ 路由 ${paths.length} 条、档案 ${arch.length} 版 / ${archivePages} 页（导航零死链）、canonical 全部通过（方案二：目录形态）`)
