export type RouteMeta = { path: string; title: string; description: string }

export const SITE_NAME = '余地 YUDAVID'

export const routeMeta: RouteMeta[] = [
  { path: '/', title: `${SITE_NAME} · 留一点余地`, description: `大一学生 TDavid 的个人站。学网络和 C 语言，课下写点代码、读点科幻。` },
  { path: '/study/', title: `学习 · ${SITE_NAME}`, description: `这学期在学什么，哪些听懂了，哪些还卡着。` },
  { path: '/code/', title: `代码 · ${SITE_NAME}`, description: `C 语言练习和几个小项目，每段都附了能跑的代码。` },
  { path: '/code/snippet/', title: `代码片段 · ${SITE_NAME}`, description: `贪吃蛇判断撞墙的那几行，和当时错在哪。` },
  { path: '/reading/', title: `阅读 · ${SITE_NAME}`, description: `六本科幻，读完的写几句，没读的先记着。` },
  { path: '/campus/', title: `校园 · ${SITE_NAME}`, description: `军训、第一节课、社团，和每天走的那条路。` },
  { path: '/journal/', title: `文章 · ${SITE_NAME}`, description: `写学习，写代码，也写点日常。` },
  { path: '/knowledge/', title: `知识库 · ${SITE_NAME}`, description: `平时整理的技术笔记和项目文档，按库归档，逐篇可读。` },
  { path: '/identity/', title: `标志 · ${SITE_NAME}`, description: `这个方框怎么来的，颜色和字体怎么定的。` },
  { path: '/about/', title: `关于 · ${SITE_NAME}`, description: `我是谁、在学什么、怎么联系我。` },
  { path: '/lab/', title: `视觉实验 · ${SITE_NAME}`, description: `给简记做的三个视觉演示：墨点粒子场、滚动叙事、能下载的海报。` },
  { path: '/archive/', title: `档案 · ${SITE_NAME}`, description: `从初三那个只有一个标题的网页，到现在。中间停过两次，一次中考，一次高考。` },
]

export const postTitles: Record<string, string> = {
  'first-network-topology': '第一次把网络拓扑 ping 通',
  'why-i-read-sci-fi': '为什么在读科幻',
  'building-this-site': '我怎样做了这个站',
  'first-month-at-college': '入学两个月',
}

export const codeTitles: Record<string, string> = {
  snake: '贪吃蛇',
  'cli-ledger': '命令行记账本',
  'personal-site': '这个个人站',
  'pta-practice': 'PTA 练习记录',
  'hcia-lab': 'HCIA 拓扑实验',
}

export const bookTitles: Record<string, string> = {
  'three-body': '三体',
  'ball-lightning': '球状闪电',
  foundation: '基地',
  '2001-space-odyssey': '2001 太空漫游',
  dune: '沙丘',
  'the-martian': '火星救援',
}

export const snippetTitle = '这段代码我盯了很久'
