import { postIndex } from './journalIndex'

export type JournalCategory = '学习' | '技术' | '阅读' | '日常'

export type JournalPost = {
  slug: string
  title: string
  subtitle: string
  category: JournalCategory
  date: string
  readingTime: string
  glyph: string
  excerpt: string
  tags: string[]
  paragraphs: string[]
  quote?: string
}

export const journalCategories: JournalCategory[] = ['学习', '技术', '阅读', '日常']

export const posts: JournalPost[] = [
  {
    slug: 'first-network-topology',
    title: '第一次把网络拓扑 ping 通',
    subtitle: 'HCIA 学习笔记 · 01',
    category: '学习',
    date: '2026.11.18',
    readingTime: '约 4 分钟',
    glyph: '网',
    excerpt: '网关填成了交换机地址，ping 一直超时。改过来，四个包都通了。',
    tags: ['HCIA', '网络', '实验'],
    paragraphs: [
      '书上讲 OSI 七层的时候，我把它当成一串要背的名词。后来在模拟器里搭了个最简单的拓扑：两台 PC、一台交换机、一台路由器，才把网线、MAC、IP 这些对上号。',
      '配置的时候卡了很久。PC 的网关填错了，ping 一直超时。我反复检查路由器的接口地址，最后发现是自己在 PC 的配置里把网关写成了交换机地址。改过来之后，四个包全部收到，延迟 0 毫秒。',
      '这个错误挺蠢的。但以前“网关”对我来说就是个名词，现在至少知道它是包出门要先找的那台设备。地址填错，包就出不去。',
      '老师说这只是最基础的实验。后面还有 VLAN、静态路由、动态路由。我先把这次错的地址记在笔记第一页。',
    ],
    quote: '这次记在笔记第一页了，下次别再犯。',
  },
  {
    slug: 'why-i-read-sci-fi',
    title: '为什么在读科幻',
    subtitle: '阅读札记 · 02',
    category: '阅读',
    date: '2026.11.12',
    readingTime: '约 3 分钟',
    glyph: '读',
    excerpt: '看《三体》的时候，明知道黑暗森林不现实，还是被它一步步推得信了。',
    tags: ['科幻', '阅读', '三体'],
    paragraphs: [
      '我读科幻没什么系统，一般晚上睡前看。最喜欢的是它先扔一个不可能的设定，然后一本正经地往下推。',
      '《三体》的黑暗森林，设定很夸张，但看着看着就接受了。跟调通一段代码差不多：明知道是自己写的，跑通那一刻还是觉得它就该这样。',
      '《球状闪电》也一样。一个离奇的雨夜，一颗球状闪电把少年的父母化为灰烬，而身下的板凳分毫无损。这个设定不合理，但作者用近乎报告文学的方式把它讲得像真的一样。我看的时候一直在想那张板凳。',
      '我读得慢，经常一本看半个月。记不住的地方就翻回去，实在看不懂就先放着。',
      '《三体》里的技术部分我跳过不少，只记住了人物和几个场景。',
    ],
    quote: '有些设定我现在也不信，但读的时候愿意跟着它走。',
  },
  {
    slug: 'building-this-site',
    title: '我怎样做了这个站',
    subtitle: '技术笔记 · 03',
    category: '技术',
    date: '2026.11.24',
    readingTime: '约 6 分钟',
    glyph: '站',
    excerpt: '第一次做 React + TypeScript。存了十几个站的截图，最后只留下纸色、宋体和一条细线。',
    tags: ['React', 'TypeScript', '设计系统'],
    paragraphs: [
      '这个站是我第一次用 React + TypeScript。动手前我存了十几个站的截图，有出版社、字体厂和设计师个人站，想看看它们为什么看起来舒服。',
      '量下来发现几个共同点：大多只用一种强调色；正文宽度在 33–48rem 之间；按钮和链接的过渡多在 0.2–0.4 秒。这个规律不一定全对，但够我用了。',
      '于是我把颜色、字号、间距都抽成变量。改一个值，全站跟着变，比一页页调省事。',
      '写到第三个页面时，同一张卡片我抄了三遍，才明白为什么要把它拆成组件。',
      '接下来想做暗色模式，把 HCIA 的笔记搬进来。评论功能还没想好要不要。',
    ],
    quote: '变量多了以后，改样式确实快了，但起名字还是很烦。',
  },
  {
    slug: 'first-month-at-college',
    title: '入学两个月',
    subtitle: '日常 · 04',
    category: '日常',
    date: '2026.11.05',
    readingTime: '约 3 分钟',
    glyph: '常',
    excerpt: '刚来的时候觉得校园很大，教学楼长得都一样。现在每天走同一条路，哪栋楼在哪个拐角，大概记住了。',
    tags: ['校园', '大一', '生活'],
    paragraphs: [
      '刚来的时候觉得校园很大，教学楼长得都一样。第一周光是找教室就花了不少时间，后来发现沿着那条种满树的路走，大部分地方都能到。',
      '第一次进实验室是在十月初。桌上摆着没见过的仪器，笔记抄了不少，回头看不太懂。那天晚上在宿舍又翻了一遍，还是没懂。',
      '还去旁听了一次 ACM 集训队，看见大家对着屏幕敲得飞快。暂时跟不上，但把入门题单存下来了。',
      '现在慢慢有了固定的路线：早上去食堂靠窗那排，上午的课在三楼，下午没课就去实验室。每天差不多这样，倒也省心。',
      '大一才刚开始。还有很多东西没试过，先记下来。',
    ],
  },
]

export function getPost(slug: string | undefined): JournalPost | undefined {
  return posts.find((p) => p.slug === slug)
}

const sortKey = (d: string) => d.replace(/\./g, '-').replace(/-(\d)(?=-|$)/g, '-0$1')
export const postsByDate = [...posts].sort((a, b) => sortKey(b.date).localeCompare(sortKey(a.date)))

if (import.meta.env.DEV) {
  const idx = new Map(posts.map((p) => [p.slug, p]))
  for (const item of postIndex) {
    const full = idx.get(item.slug)
    if (!full) { console.warn(`[journal] postIndex 多余项: ${item.slug}`); continue }
    if (full.title !== item.title || full.excerpt !== item.excerpt || full.date !== item.date) {
      console.warn(`[journal] postIndex 与 posts 不一致: ${item.slug}`)
    }
  }
}
