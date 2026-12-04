import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const DATA = join(ROOT, 'src/data')
const BAD = /【换成|【待补|【此处|TODO[:：]\s*换成/
const hits = []

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(ts|tsx)$/.test(name)) {
      const lines = readFileSync(p, 'utf-8').split(/\r?\n/)
      lines.forEach((line, i) => {
        if (BAD.test(line)) hits.push(`${relative(ROOT, p)}:${i + 1}  ${line.trim()}`)
      })
    }
  }
}
walk(DATA)

if (hits.length) {
  console.error('构建中止：数据文件仍有写作占位符\n' + hits.join('\n'))
  process.exit(1)
}
console.log('[check-copy] 数据文件无写作占位符，通过')
