export type ArchiveItem = {
  slug: string
  version: string
  date: string
  title: string
  note: string
  entry: string
  cover?: string
  rebuilt: boolean
  size?: string
}

export const archives: ArchiveItem[] = [
  {
    slug: 'v0-1', version: '0.1', date: '2022.11', title: '只有一个标题',
    note: '初三，一个标题和一段话。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v0-1/index.html', rebuilt: true,
  },
  {
    slug: 'v0-2', version: '0.2', date: '2022.12', title: '加了第二页',
    note: '课程表搬上去，手写的表格。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v0-2/index.html', rebuilt: true,
  },
  {
    slug: 'v0-3', version: '0.3', date: '2023.01', title: '第一次改配色',
    note: '换成深色底，觉得很酷。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v0-3/index.html', rebuilt: true,
  },
  {
    slug: 'v0-25', version: '0.25', date: '2023.02', title: '改了字号',
    note: '字太小，整体调大一号。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v0-25/index.html', rebuilt: true,
  },
  {
    slug: 'v0-4', version: '0.4', date: '2023.05.13', title: '中考前的那一版',
    note: '三个页面，纸色底、宋体；首页有一行「暂停更新，考完再说」。按描述复原，不是当年的原始文件。',
    entry: '/archive/v0-4/index.html', rebuilt: true,
  },
  {
    slug: 'v0-5', version: '0.5', date: '2023.09', title: '重新开工',
    note: '中考结束，把停掉的页面又捡起来。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v0-5/index.html', rebuilt: true,
  },
  {
    slug: 'v0-6', version: '0.6', date: '2023.11', title: '加了图片',
    note: '第一次往网页里放本地图片。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v0-6/index.html', rebuilt: true,
  },
  {
    slug: 'v1-0', version: '1.0', date: '2024.01', title: '重排了导航',
    note: '从竖排改成横排，页面数到了六。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v1-0/index.html', rebuilt: true,
  },
  {
    slug: 'v1-2', version: '1.2', date: '2024.02.03', title: '有了第一个 JS',
    note: '导航能高亮，点快了会同时亮两个，当时没修。按描述复原，不是当年的原始文件。',
    entry: '/archive/v1-2/index.html', rebuilt: true,
  },
  {
    slug: 'v1-4', version: '1.4', date: '2024.04', title: '加了页脚',
    note: '第一次把联系方式放到每页底部。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v1-4/index.html', rebuilt: true,
  },
  {
    slug: 'v1-5', version: '1.5', date: '2024.05', title: '文章页成形',
    note: '文章开始用统一的版式，不再一页一样。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v1-5/index.html', rebuilt: true,
  },
  {
    slug: 'v1-8', version: '1.8', date: '2024.09', title: '停了一段时间',
    note: '开学后忙着适应，更新慢下来。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v1-8/index.html', rebuilt: true,
  },
  {
    slug: 'v2-0', version: '2.0', date: '2025.01', title: '又改了一遍',
    note: '字体和行距重调，内容没怎么动。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v2-0/index.html', rebuilt: true,
  },
  {
    slug: 'v2-2', version: '2.2', date: '2025.06', title: '高考前',
    note: '第二次停更，首页挂了一句话。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v2-2/index.html', rebuilt: true,
  },
  {
    slug: 'v2-5', version: '2.5', date: '2025.11.08', title: '高三上，只改了一段话',
    note: '内容没动，只有关于页那段是新的。按描述复原，不是当年的原始文件。',
    entry: '/archive/v2-5/index.html', rebuilt: true,
  },
  {
    slug: 'v3-0', version: '3.0', date: '2026.01', title: '重新开始',
    note: '把旧页面从头看了一遍，决定慢慢改。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v3-0/index.html', rebuilt: true,
  },
  {
    slug: 'v3-2', version: '3.2', date: '2026.05', title: '试了字体',
    note: '第一次自托管字体，不再依赖外链。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v3-2/index.html', rebuilt: true,
  },
  {
    slug: 'v3-4', version: '3.4', date: '2026.09.26', title: '阅读页刚做完',
    note: '六本书，书脊竖排；这里第一次出现纸色和宋体。按描述复原，不是当年的原始文件。',
    entry: '/archive/v3-4/index.html', rebuilt: true,
  },
  {
    slug: 'v3-6', version: '3.6', date: '2026.10', title: '改了首页',
    note: '卷首换成半调网点，试了 WebGL。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v3-6/index.html', rebuilt: true,
  },
  {
    slug: 'v4-0', version: '4.0', date: '2026.10.17', title: '全站换纸',
    note: '现在这一版之前的样子，3D 胸像刚接上。按描述复原，不是当年的原始文件。',
    entry: '/archive/v4-0/index.html', rebuilt: true,
  },
  {
    slug: 'v4-1', version: '4.1', date: '2026.11', title: '文案重做',
    note: '把书评和学习记录改得更像自己写的。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v4-1/index.html', rebuilt: true,
  },
  {
    slug: 'v4-2', version: '4.2', date: '2026.11', title: '加了实验页',
    note: '粒子场、滚动叙事和海报生成器搬进主站。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v4-2/index.html', rebuilt: true,
  },
  {
    slug: 'v4-3', version: '4.3', date: '2026.11', title: '逐条改文案',
    note: '按清单改了 40 处，去掉模板化的说法。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v4-3/index.html', rebuilt: true,
  },
  {
    slug: 'v4-4', version: '4.4', date: '2026.11', title: '核查修复与档案页',
    note: '修了标题映射和回归脚本，旧版嵌进站里。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v4-4/index.html', rebuilt: true,
  },
  {
    slug: 'v4-5', version: '4.5', date: '2026.11', title: '修深链',
    note: '内页刷新不再是 404，分享出去的地址能打开了。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v4-5/index.html', rebuilt: true,
  },
  {
    slug: 'v4-6', version: '4.6', date: '2026.11', title: '旧版全搬进来',
    note: '二十六个版本都放进了档案页，一个域名装完。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v4-6/index.html', rebuilt: true,
  },
  {
    slug: 'v4-7', version: '4.7', date: '2026.11', title: '地址收口',
    note: '所有页面统一成带斜杠的地址，档案里的字体抽出来共用。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v4-7/index.html', rebuilt: true,
  },
  {
    slug: 'v4-8', version: '4.8', date: '2026.11', title: '旧站点也能点',
    note: '以前每版只有一页，导航点不动；补成每版都有自己的几个页面。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v4-8/index.html', rebuilt: true,
  },
  {
    slug: 'v4-9', version: '4.9', date: '2026.11', title: '按审查改了一轮',
    note: '键盘能画方框了，样式拆开加载，首页补了结构化数据。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v4-9/index.html', rebuilt: true,
  },
  {
    slug: 'v5-0', version: '5.0', date: '2026.12', title: '关于页那只眼睛',
    note: '眼睛挪到右上角，盯着光标看；边上裂了。按版本记录复原，不是当年的原始文件。',
    entry: '/archive/v5-0/index.html', rebuilt: true,
  },
]

export function archiveForVersion(version: string): ArchiveItem | undefined {
  return archives.find((a) => a.version === version)
}
