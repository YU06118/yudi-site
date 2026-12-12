
export type Version = {
  version: string
  date: string
  label: string
  note: string
}

export const versions: Version[] = [
  { version: '0.1', date: '2022.11', label: '只有一个标题', note: '初三，一个只有标题和一段话的网页。' },
  { version: '0.2', date: '2022.12', label: '加了第二页', note: '把课程表搬了上去，手写的表格。' },
  { version: '0.3', date: '2023.01', label: '第一次改配色', note: '换成深色底，觉得很酷。' },
  { version: '0.25', date: '2023.02', label: '改了字号', note: '觉得字太小，整体调大了一号。' },
  { version: '0.4', date: '2023.05', label: '中考前的那一版', note: '三个页面，纸色底、宋体；首页有一行「暂停更新，考完再说」。' },
  { version: '0.5', date: '2023.09', label: '重新开工', note: '中考结束，把停掉的页面又捡起来。' },
  { version: '0.6', date: '2023.11', label: '加了图片', note: '第一次往网页里放本地图片。' },
  { version: '1.0', date: '2024.01', label: '重排了导航', note: '从竖排改成横排，页面数到了六。' },
  { version: '1.2', date: '2024.02', label: '有了第一个 JS', note: '导航能高亮，点快了会同时亮两个，当时没修。' },
  { version: '1.4', date: '2024.04', label: '加了页脚', note: '第一次把联系方式放到每页底部。' },
  { version: '1.5', date: '2024.05', label: '文章页成形', note: '文章开始用统一的版式，不再一页一样。' },
  { version: '1.8', date: '2024.09', label: '停了一段时间', note: '开学后忙着适应，站的更新慢下来。' },
  { version: '2.0', date: '2025.01', label: '又改了一遍', note: '字体和行距重调，内容没怎么动。' },
  { version: '2.2', date: '2025.06', label: '高考前', note: '第二次停更，首页挂了一句话。' },
  { version: '2.5', date: '2025.11', label: '高三上，只改了一段话', note: '内容没动，只有关于页那段是新的。' },
  { version: '3.0', date: '2026.01', label: '重新开始', note: '把旧页面从头看了一遍，决定慢慢改。' },
  { version: '3.2', date: '2026.05', label: '试了字体', note: '第一次自托管字体，不再依赖外链。' },
  { version: '3.4', date: '2026.09', label: '阅读页刚做完', note: '六本书，书脊竖排；这里第一次出现纸色和宋体。' },
  { version: '3.6', date: '2026.10', label: '改了首页', note: '卷首换成半调网点，试了 WebGL。' },
  { version: '4.0', date: '2026.10', label: '全站换纸', note: '现在这一版之前的样子，3D 胸像刚接上。' },
  { version: '4.1', date: '2026.11', label: '文案重做', note: '把书评和学习记录改得更像自己写的。' },
  { version: '4.2', date: '2026.11', label: '加了实验页', note: '粒子场、滚动叙事和海报生成器搬进主站。' },
  { version: '4.3', date: '2026.11', label: '逐条改文案', note: '按清单改了 40 处，去掉模板化的说法。' },
  { version: '4.4', date: '2026.11', label: '核查修复与档案页', note: '修了标题映射和回归脚本，旧版直接嵌进站里。' },
  { version: '4.5', date: '2026.11', label: '修深链', note: '内页刷新不再是 404，分享出去的地址能打开了。' },
  { version: '4.6', date: '2026.11', label: '旧版全搬进来', note: '二十四个版本都放进了档案页，一个域名装完。' },
  { version: '4.7', date: '2026.11', label: '地址收口', note: '所有页面统一成带斜杠的地址，档案里的字体抽出来共用。' },
  { version: '4.8', date: '2026.11', label: '旧站点也能点', note: '以前每版只有一页，导航点不动；补成每版都有自己的几个页面。' },
  { version: '4.9', date: '2026.11', label: '按审查改了一轮', note: '键盘能画方框了，样式拆开加载，首页补了结构化数据。' },
  { version: '5.0', date: '2026.12', label: '关于页那只眼睛', note: '眼睛挪到右上角，盯着光标看；边上裂了。档案也一起搬到这一版。' },
]

export const currentVersion = '5.0'

export const TIMELINE_START = { year: 2022, month: 11 }
export const TIMELINE_MONTHS = 49

export function monthIndex(date: string): number {
  const [y, m] = date.split('.').map(Number)
  return (y - TIMELINE_START.year) * 12 + (m - TIMELINE_START.month)
}
