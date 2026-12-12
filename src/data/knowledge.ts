export type KbBlock =
  | { t: 'p'; x: string }
  | { t: 'h'; l: number; x: string }
  | { t: 'li'; x: string; o?: number }
  | { t: 'quote'; x: string }
  | { t: 'code'; x: string; lang?: string }
  | { t: 'table'; rows: string[][] }

export type KbDocMeta = {
  slug: string
  title: string
  type: string
  chars: number
  source: string
}

export type KbLibrarySummary = {
  slug: string
  order: number
  name: string
  summary: string
  updatedAt: string
  docCount: number
  chars: number
  types: Record<string, number>
  skipped: Record<string, number>
  visible: boolean
}

export type KbIndex = {
  generatedAt: string
  libraries: KbLibrarySummary[]
  stats: { libraries: number; docs: number; chars: number }
}

export type KbLibrary = {
  slug: string
  order: number
  name: string
  category: string
  summary: string
  updatedAt: string
  docs: KbDocMeta[]
  chars: number
  types: Record<string, number>
  skipped: Record<string, number>
}

export type KbDoc = {
  slug: string
  title: string
  source: string
  type: string
  chars: number
  blocks: KbBlock[]
}

export type KbLibraryDocs = {
  slug: string
  blocks: Record<string, KbBlock[]>
}

const KB_BASE = `${import.meta.env.BASE_URL}kb/`

const pending = new Map<string, Promise<unknown>>()

function loadJson<T>(file: string): Promise<T> {
  const cached = pending.get(file) as Promise<T> | undefined
  if (cached) return cached
  const task = fetch(`${KB_BASE}${file}`)
    .then((res) => {
      if (!res.ok) throw new Error(`知识库数据加载失败：${file}（${res.status}）`)
      return res.json() as Promise<T>
    })
    .catch((err: unknown) => {
      pending.delete(file)
      throw err
    })
  pending.set(file, task)
  return task
}

export const loadKbIndex = () => loadJson<KbIndex>('index.json')
export const loadKbLibrary = (slug: string) => loadJson<KbLibrary>(`${slug}.json`)
export const loadKbLibraryDocs = (slug: string) => loadJson<KbLibraryDocs>(`${slug}.docs.json`)
export const loadKbDoc = async (librarySlug: string, docSlug: string): Promise<KbDoc> => {
  const [library, docStore] = await Promise.all([loadKbLibrary(librarySlug), loadKbLibraryDocs(librarySlug)])
  const meta = library.docs.find((item) => item.slug === docSlug)
  if (!meta) throw new Error(`知识库文档不存在：${librarySlug}/${docSlug}`)
  return { ...meta, blocks: docStore.blocks[docSlug] ?? [] }
}

export function formatChars(chars: number): string {
  if (chars >= 10000) return `${(chars / 10000).toFixed(1)} 万字`
  if (chars >= 1000) return `${(chars / 1000).toFixed(1)} 千字`
  return `${chars} 字`
}

export function padOrder(order: number): string {
  return String(order).padStart(2, '0')
}

const TYPE_LABELS: Record<string, string> = {
  md: 'Markdown',
  markdown: 'Markdown',
  html: 'HTML',
  htm: 'HTML',
  csv: 'CSV',
  txt: '文本',
  json: 'JSON',
  py: 'Python',
  js: 'JavaScript',
  ts: 'TypeScript',
}

export function typeLabel(type: string): string {
  return TYPE_LABELS[type] ?? type.toUpperCase()
}

export function sourceLabel(skipped: Record<string, number>): string {
  const entries = Object.entries(skipped).filter(([, count]) => count > 0)
  if (!entries.length) return ''
  const names: Record<string, string> = { png: '图片', jpg: '图片', jpeg: '图片', xlsx: '表格', missing: '原件缺失', empty: '空文件', unreadable: '读取失败', noblocks: '无正文', docx: '文档', pdf: 'PDF' }
  return entries.map(([ext, count]) => `${names[ext] ?? ext} ${count}`).join('、')
}
