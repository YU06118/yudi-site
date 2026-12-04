export type PostIndexItem = {
  slug: string
  title: string
  subtitle: string
  category: string
  date: string
  readingTime: string
  glyph: string
  excerpt: string
  tags: string[]
}

export const postIndex: PostIndexItem[] = [
  { slug: 'first-network-topology', title: '第一次把网络拓扑 ping 通', subtitle: 'HCIA 学习笔记 · 01', category: '学习', date: '2026.11.18', readingTime: '约 4 分钟', glyph: '网', excerpt: '网关填成了交换机地址，ping 一直超时。改过来，四个包都通了。', tags: ['HCIA', '网络', '实验'] },
  { slug: 'why-i-read-sci-fi', title: '为什么在读科幻', subtitle: '阅读札记 · 02', category: '阅读', date: '2026.11.12', readingTime: '约 3 分钟', glyph: '读', excerpt: '看《三体》的时候，明知道黑暗森林不现实，还是被它一步步推得信了。', tags: ['科幻', '阅读', '三体'] },
  { slug: 'building-this-site', title: '我怎样做了这个站', subtitle: '技术笔记 · 03', category: '技术', date: '2026.11.24', readingTime: '约 6 分钟', glyph: '站', excerpt: '第一次做 React + TypeScript。存了十几个站的截图，最后只留下纸色、宋体和一条细线。', tags: ['React', 'TypeScript', '设计系统'] },
  { slug: 'first-month-at-college', title: '入学两个月', subtitle: '日常 · 04', category: '日常', date: '2026.11.05', readingTime: '约 3 分钟', glyph: '常', excerpt: '刚来的时候觉得校园很大，教学楼长得都一样。现在每天走同一条路，哪栋楼在哪个拐角，大概记住了。', tags: ['校园', '大一', '生活'] },
]

const sortKey = (d: string) => d.replace(/\./g, '-').replace(/-(\d)(?=-|$)/g, '-0$1')
export const postIndexByDate = [...postIndex].sort((a, b) => sortKey(b.date).localeCompare(sortKey(a.date)))
