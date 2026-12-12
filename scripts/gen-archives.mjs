import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const DEST = join(ROOT, 'public', 'archive')
const FONT_SRC = join(ROOT, 'public', 'fonts', 'alegreya-latin.woff2')

const C = {
  paper: '#eae4df', ink: '#443235', muted: '#6f5a5d',
  line: '#d3c8c3', olive: '#496631', wash: '#f5f1ed',
  dark: '#242124', darkInk: '#ece3d7', darkLine: '#574b4e', darkWash: '#2e2a2e',
}

const noteText = '这一版按版本记录的描述复原，不是当年的原始文件。原始文件未找到，内容基于现有版本改写。'

const NAV_FILES = {
  '首页': 'index.html', '学习': 'study.html', '代码': 'code.html',
  '阅读': 'reading.html', '书架': 'reading.html', '校园': 'campus.html',
  '文章': 'journal.html', '手记': 'journal.html', '笔记': 'notes.html',
  '图片': 'images.html', '标志': 'identity.html', '关于': 'about.html',
  '实验': 'lab.html', '档案': 'archive.html', '课程表': 'schedule.html',
}
for (const name of Object.keys(NAV_FILES)) {
  if (!NAV_FILES[name].endsWith('.html')) throw new Error(`导航文件名非法: ${name}`)
}

const SUB_BODY = {
  '学习': `  <p class="lead">HCIA 和 C 语言，两门都在学。</p>
  <p>拓扑图改了好几遍，网关写反过一次。ping 通那天把终端截图存了下来，虽然看不清字。</p>
  <section class="block"><h2>这学期</h2><p class="muted">命令抄在本子上，敲错过就画个圈。指针那章看了两遍，还是有点绕。</p></section>`,
  '代码': `  <p class="lead">课后写的小东西，能跑就行。</p>
  <p>贪吃蛇判断撞墙那几行改了三个晚上。命令行记账本最早只有两个函数，加分类是后来才补的。</p>
  <section class="block"><h2>代码在做什么</h2><p class="muted">PTA 的题目照着提示敲，HCIA 的拓扑在模拟器里连。能跑起来就算过关。</p></section>`,
  '阅读': `  <p class="lead">读完的写几句，没读完的先记着。</p>
  <p>《三体》看完那天正好停电，躺在床上把最后几章想了一遍。《球状闪电》读到一半放下了，那时还没弄懂。</p>
  <section class="block"><h2>书架</h2><p class="muted">六本书，书脊竖排。纸色和宋体就是从阅读页开始的。</p></section>`,
  '书架': `  <p class="lead">读完的写几句，没读完的先记着。</p>
  <p>《三体》看完那天正好停电，躺在床上把最后几章想了一遍。《球状闪电》读到一半放下了，那时还没弄懂。</p>
  <section class="block"><h2>书架</h2><p class="muted">六本书，书脊竖排。纸色和宋体就是从阅读页开始的。</p></section>`,
  '校园': `  <p class="lead">军训、第一节课、社团，和每天走的那条路。</p>
  <p>九月最忙，课表看不太懂。社团招新那天在宿舍楼下站了半小时，最后没报名。</p>
  <section class="block"><h2> campus</h2><p class="muted">从宿舍到教学楼的那条路走了两个月才记住岔口。</p></section>`,
  '文章': `  <p class="lead">写学习，写代码，也写点日常。</p>
  <ul style="list-style:none;padding:0;margin:1rem 0"><li style="padding:.6rem 0;border-bottom:1px solid ${C.line}">第一次把网络拓扑 ping 通 <span class="muted mono">· 2024.04.18</span></li><li style="padding:.6rem 0;border-bottom:1px solid ${C.line}">为什么在读科幻 <span class="muted mono">· 2025.11.12</span></li><li style="padding:.6rem 0;border-bottom:1px solid ${C.line}">入学两个月 <span class="muted mono">· 2026.01.05</span></li></ul>
  <p class="muted">标题、日期、正文三段。这个结构后来一直没换。</p>`,
  '手记': `  <p class="lead">几篇短的记录，写在这套底色上。</p>
  <p>停更那阵子什么也没写，页面都留着。后来翻回去看，反而觉得没删是对的。</p>
  <section class="block"><h2>最近几篇</h2><p class="muted">一段话一篇，不写标题的日子也有。</p></section>`,
  '笔记': `  <p class="lead">随手记的东西，不成篇。</p>
  <p>子网掩码的算法写在第一页，翻了几次就记住了。C 语言的运算符优先级抄了一张表，贴在显示器边上。</p>
  <section class="block"><h2>笔记</h2><p class="muted">记给自己看的，格式很乱。</p></section>`,
  '图片': `  <p class="lead">第一次往网页里放本地图片。</p>
  <div style="height:11rem;border:1px solid ${C.line};background:${C.wash};display:flex;align-items:center;justify-content:center;color:${C.muted};font-size:.85rem;margin:1rem 0">一张本地图片（此处为占位）</div>
  <p class="muted">原图找不到了，这里只留了个框。</p>`,
  '标志': `  <p class="lead">这个方框怎么来的。</p>
  <p>留一点余地，所以方框故意右上角不封口。颜色和字号后来做成变量，改一处全站跟着变。</p>
  <section class="block"><h2>方框</h2><p class="muted">纸色做底，墨色写字，橄榄绿只用在要紧的地方。</p></section>`,
  '关于': `  <p class="lead">我是谁、在学什么、怎么联系我。</p>
  <p>计算机科学与技术，大一。课后做这个站，睡前读点科幻。学网络和 C 语言，哪些听懂了，哪些还卡着，都写在这里。</p>
  <section class="block"><h2>联系</h2><p class="muted">邮箱放在每页底部，复制起来方便。</p></section>`,
  '实验': `  <p class="lead">几个想试的效果，放在单独一页。</p>
  <p>墨点粒子场、滚动叙事、能下载的海报。颜色沿用主站的纸色和橄榄绿，没有另起一套。</p>
  <section class="block"><h2>效果</h2><p class="muted">尊重系统的减少动态设置；关掉动画也照样能看。</p></section>`,
  '档案': `  <p class="lead">从初三那个只有一个标题的网页，到现在。</p>
  <p>中间停过两次，一次中考，一次高考。版本号是自己定的，不代表什么标准。</p>
  <section class="block"><h2>时间线</h2><p class="muted">按年分组，旧的页面嵌在站内，点开不跳出去。</p></section>`,
  '课程表': `  <p class="lead">加了第二页，把课程表搬了上来。</p>
  <table style="width:100%;border-collapse:collapse;margin:1rem 0;font-size:.9rem"><thead><tr><th style="border:1px solid ${C.line};padding:.45rem .6rem">节次</th><th style="border:1px solid ${C.line};padding:.45rem .6rem">周一</th><th style="border:1px solid ${C.line};padding:.45rem .6rem">周二</th></tr></thead><tbody><tr><td style="border:1px solid ${C.line};padding:.45rem .6rem">上午 1</td><td style="border:1px solid ${C.line};padding:.45rem .6rem">语文</td><td style="border:1px solid ${C.line};padding:.45rem .6rem">数学</td></tr><tr><td style="border:1px solid ${C.line};padding:.45rem .6rem">上午 2</td><td style="border:1px solid ${C.line};padding:.45rem .6rem">数学</td><td style="border:1px solid ${C.line};padding:.45rem .6rem">英语</td></tr></tbody></table>
  <p class="muted">表格是一格一格手写的，列宽对不齐。</p>`,
}
for (const [name, file] of Object.entries(NAV_FILES)) {
  if (file !== 'index.html' && !SUB_BODY[name]) throw new Error(`子页面缺正文: ${name}`)
}

function shell({ version, title, date, nav = ['首页'], body, activeNav = '首页',
  extraCss = '', extraScript = '', bg = C.paper, color = C.ink, muted = C.muted,
  line = C.line, accent = C.olive, wash = C.wash }) {
  const navHtml = nav.map((n) => {
    const file = NAV_FILES[n]
    const active = n === activeNav
    return `<a href="${file}"${active ? ' class="is-active" aria-current="page"' : ''}>${n}</a>`
  }).join('')
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>${title} · 余地 ${version}</title>
<style>
@font-face{font-family:"AlegreyaLocal";src:url("../_shared/alegreya-latin.woff2") format("woff2");font-display:swap}
*{box-sizing:border-box}
html{background:${bg};color:${color};font-family:"AlegreyaLocal","Songti SC","Noto Serif SC",serif;line-height:1.9;-webkit-text-size-adjust:100%}
body{margin:0;padding:0}
.wrap{max-width:44rem;margin:0 auto;padding:2.5rem 1.5rem 5rem}
.head{border-bottom:1px solid ${line};padding-bottom:1.6rem;margin-bottom:2rem}
.ver{font-family:ui-monospace,monospace;font-size:.72rem;letter-spacing:.12em;color:${muted}}
h1{font-size:2rem;font-weight:600;margin:.5rem 0 .3rem;letter-spacing:.02em}
.date{font-family:ui-monospace,monospace;font-size:.75rem;color:${muted}}
nav{display:flex;flex-wrap:wrap;gap:1.1rem;margin:1.6rem 0 2.4rem;font-size:.9rem}
nav a{color:${color};text-decoration:none;border-bottom:1px solid transparent}
nav a:hover,nav a.is-active{color:${accent};border-bottom-color:${accent}}
p{margin:0 0 1.2rem}
.lead{font-size:1.08rem}
.block{margin:2.6rem 0;padding-top:1.4rem;border-top:1px solid ${line}}
.block h2{font-size:1.05rem;font-weight:600;margin:0 0 .7rem;color:${accent}}
.muted{color:${muted};font-size:.86rem}
.note{margin-top:3rem;padding:1rem 1.2rem;border:1px solid ${line};background:${wash};font-size:.84rem;color:${muted}}
${extraCss}
@media(max-width:600px){.wrap{padding:1.8rem 1.1rem 4rem}h1{font-size:1.65rem}nav{gap:.8rem}}
</style>
</head>
<body>
<div class="wrap">
  <header class="head">
    <div class="ver">余地 · VERSION ${version}</div>
    <h1>${title}</h1>
    <div class="date">${date}</div>
  </header>
  <nav>${navHtml}</nav>
${body}
  <p class="note">${noteText}</p>
</div>
${extraScript}
</body>
</html>
`
}

const pages = [
  {
    slug: 'v0-1', version: '0.1', date: '2022.11', title: '只有一个标题',
    nav: ['首页'],
    body: `  <p class="lead">这是我的网页。</p>
  <p>初三那会儿，能有一个自己的页面就很高兴。上面一行标题，下面一句话，写完就传上去。</p>
  <section class="block"><h2>这一版有什么</h2><p class="muted">一个标题，一段话。没有导航，没有样式表，也没有图片。</p></section>`,
  },
  {
    slug: 'v0-2', version: '0.2', date: '2022.12', title: '加了第二页',
    nav: ['首页', '课程表'],
    body: SUB_BODY['课程表'],
  },
  {
    slug: 'v0-3', version: '0.3', date: '2023.01', title: '第一次改配色',
    nav: ['首页', '手记', '关于'],
    bg: C.dark, color: C.darkInk, muted: '#b9a9ab', line: C.darkLine, accent: '#a9bd8c', wash: C.darkWash,
    body: `  <p class="lead">换成深色底，觉得很酷。</p>
  <p>在别人的博客里看到黑底浅字，回来就把背景改了。看久了眼睛累，但当时没管。</p>
  <section class="block"><h2>手记</h2><p class="muted">几行关于新学期的记录，写在深色底上。</p></section>`,
  },
  {
    slug: 'v0-25', version: '0.25', date: '2023.02', title: '改了字号',
    nav: ['首页', '手记', '关于'],
    extraCss: `html{font-size:19px}h1{font-size:2.4rem}.lead{font-size:1.2rem}`,
    body: `  <p class="lead">觉得字太小，整体调大了一号。</p>
  <p>把基准字号调大，标题也跟着变大。那阵子刚学会用 em，觉得特别方便。</p>
  <section class="block"><h2>手记</h2><p class="muted">这一版只有字号变了，内容一个字没动。</p></section>`,
  },
  {
    slug: 'v0-4', version: '0.4', date: '2023.05.13', title: '中考前的那一版',
    nav: ['首页', '手记', '关于'],
    body: `  <p class="lead" style="border-left:3px solid ${C.ink};padding-left:1rem">暂停更新，考完再说。</p>
  <p class="lead">纸色底，宋体。三个页面，写到中考前就停了。</p>
  <section class="block"><h2>手记</h2><p class="muted">几篇短的记录，写在这套纸色底上。</p></section>`,
  },
  {
    slug: 'v0-5', version: '0.5', date: '2023.09', title: '重新开工',
    nav: ['首页', '手记', '关于'],
    body: `  <p class="lead">中考结束，把停掉的页面又捡起来。</p>
  <p>隔了几个月没动，重新打开编辑器，发现连文件路径都忘了。改了一下午才跑起来。</p>
  <section class="block"><h2>手记</h2><p class="muted">先写了几句暑假的事，再慢慢补旧页面。</p></section>`,
  },
  {
    slug: 'v0-6', version: '0.6', date: '2023.11', title: '加了图片',
    nav: ['首页', '手记', '图片', '关于'],
    body: SUB_BODY['图片'],
  },
  {
    slug: 'v1-0', version: '1.0', date: '2024.01', title: '重排了导航',
    nav: ['首页', '学习', '手记', '图片', '笔记', '关于'],
    body: `  <p class="lead">从竖排改成横排，页面数到了六。</p>
  <p>竖排导航占地方，横过来之后正文能宽一点。当时觉得六页已经很多了。</p>
  <section class="block"><h2>这一版的六个页面</h2><p class="muted">首页、学习、手记、图片、笔记、关于。有几页只放了一句话。</p></section>`,
  },
  {
    slug: 'v1-2', version: '1.2', date: '2024.02.03', title: '有了第一个 JS',
    nav: ['首页', '手记', '笔记', '关于'],
    body: `  <p class="lead">导航能高亮了。点快了会同时亮两个，当时没修。</p>
  <section class="block"><h2>导航</h2><p class="muted">高亮由一段原生 JS 控制。快速连点时可能同时亮两个。</p></section>`,
  },
  {
    slug: 'v1-4', version: '1.4', date: '2024.04', title: '加了页脚',
    nav: ['首页', '学习', '手记', '笔记', '关于'],
    body: `  <p class="lead">第一次把联系方式放到每页底部。</p>
  <p>之前想找邮箱得翻到关于页。现在每页最下面都有一行，复制起来方便。</p>
  <section class="block"><h2>页脚</h2><p class="muted">一行邮箱，一行年份。那会儿还手写 copyright。</p></section>
  <footer style="margin-top:3rem;padding-top:1rem;border-top:1px solid ${C.line};font-size:.8rem;color:${C.muted}">© 2024 余地 · a13662221963@163.com</footer>`,
  },
  {
    slug: 'v1-5', version: '1.5', date: '2024.05', title: '文章页成形',
    nav: ['首页', '学习', '文章', '关于'],
    body: SUB_BODY['文章'],
  },
  {
    slug: 'v1-8', version: '1.8', date: '2024.09', title: '停了一段时间',
    nav: ['首页', '文章', '关于'],
    body: `  <p class="lead">开学后忙着适应，站的更新慢下来。</p>
  <p>那段时间一周只动一次，后来变成一个月。页面都还在，没有关掉。</p>
  <section class="block"><h2>最近更新</h2><p class="muted">2024.09 · 下一篇还没想好写什么。</p></section>`,
  },
  {
    slug: 'v2-0', version: '2.0', date: '2025.01', title: '又改了一遍',
    nav: ['首页', '学习', '文章', '关于'],
    extraCss: `html{line-height:2.1;letter-spacing:.02em}`,
    body: `  <p class="lead">字体和行距重调，内容没怎么动。</p>
  <p>把行距拉开，字距加了一点。整页看着松了些。版本号跳到 2.0，其实只改了样式。</p>
  <section class="block"><h2>改了什么</h2><p class="muted">行高、字距、标题大小。没有新页面。</p></section>`,
  },
  {
    slug: 'v2-2', version: '2.2', date: '2025.06', title: '高考前',
    nav: ['首页', '文章', '关于'],
    body: `  <p class="lead" style="border-left:3px solid ${C.ink};padding-left:1rem">暂停更新，考完再说。</p>
  <p>第二次停更，首页挂了一句话。页面没删，只是不再往上加东西。</p>
  <section class="block"><h2>手记</h2><p class="muted">这一版没有新文章，只有首页那句话。</p></section>`,
  },
  {
    slug: 'v2-5', version: '2.5', date: '2025.11.08', title: '高三上，只改了一段话',
    nav: ['首页', '手记', '关于'],
    body: `  <p class="lead">内容没动，只有关于页那一段是新的。</p>
  <section class="block"><h2>手记</h2><p class="muted">几篇短的记录，写在这套纸色底上。</p></section>`,
  },
  {
    slug: 'v3-0', version: '3.0', date: '2026.01', title: '重新开始',
    nav: ['首页', '学习', '文章', '关于'],
    body: `  <p class="lead">把旧页面从头看了一遍，决定慢慢改。</p>
  <p>有些页面连自己都看不懂了。先不动结构，一处一处改文字。</p>
  <section class="block"><h2>从哪开始</h2><p class="muted">先改关于页，再改文章。旧的表格和图片先留着。</p></section>`,
  },
  {
    slug: 'v3-2', version: '3.2', date: '2026.05', title: '试了字体',
    nav: ['首页', '学习', '文章', '关于'],
    extraCss: `.sample{font-size:1.5rem;letter-spacing:.04em;padding:1rem 0;color:${C.olive}}`,
    body: `  <p class="lead">第一次自托管字体，不再依赖外链。</p>
  <p>把 woff2 放进项目目录，用 @font-face 引用。断网也能显示同样的字。</p>
  <p class="sample">Aa Bb Cc · 留一点余地</p>`,
  },
  {
    slug: 'v3-4', version: '3.4', date: '2026.09.26', title: '阅读页刚做完',
    nav: ['首页', '阅读', '手记', '关于'],
    body: `  <p class="lead">六本书，书脊竖排。纸色和宋体从这里开始。</p>
  <section class="block"><h2>书架</h2><div><div style="writing-mode:vertical-rl;border:1px solid ${C.line};padding:.8rem .5rem;min-height:8rem;display:inline-block;margin:0 .45rem .5rem 0">三体</div><div style="writing-mode:vertical-rl;border:1px solid ${C.line};padding:.8rem .5rem;min-height:8rem;display:inline-block;margin:0 .45rem .5rem 0">球状闪电</div><div style="writing-mode:vertical-rl;border:1px solid ${C.line};padding:.8rem .5rem;min-height:8rem;display:inline-block;margin:0 .45rem .5rem 0">基地</div><div style="writing-mode:vertical-rl;border:1px solid ${C.line};padding:.8rem .5rem;min-height:8rem;display:inline-block;margin:0 .45rem .5rem 0">2001 太空漫游</div><div style="writing-mode:vertical-rl;border:1px solid ${C.line};padding:.8rem .5rem;min-height:8rem;display:inline-block;margin:0 .45rem .5rem 0">沙丘</div><div style="writing-mode:vertical-rl;border:1px solid ${C.line};padding:.8rem .5rem;min-height:8rem;display:inline-block;margin:0 .45rem .5rem 0">火星救援</div></div></section>`,
  },
  {
    slug: 'v3-6', version: '3.6', date: '2026.10', title: '改了首页',
    nav: ['首页', '学习', '文章', '关于'],
    extraCss: `.halftone{height:12rem;margin:1.5rem 0;border:1px solid ${C.line};background-image:radial-gradient(${C.ink} 1px,transparent 1.2px);background-size:7px 7px;background-color:${C.wash};display:flex;align-items:center;justify-content:center;font-size:3.5rem;color:${C.ink}}`,
    body: `  <p class="lead">卷首换成半调网点，试了 WebGL。</p>
  <div class="halftone">大</div>
  <p class="muted">一张由圆点组成的图，鼠标移上去会散开。这一版还在用平面旋转。</p>`,
  },
  {
    slug: 'v4-0', version: '4.0', date: '2026.10.17', title: '全站换纸',
    nav: ['首页', '学习', '代码', '阅读', '关于'],
    extraCss: `@keyframes spin{from{transform:rotateY(0)}to{transform:rotateY(-360deg)}}
.bust{margin:2rem auto;width:min(100%,15rem);aspect-ratio:11/15;background:#1b1b1f;border:1px solid ${C.line};perspective:800px;overflow:hidden}
.bust__in{width:100%;height:100%;animation:spin 18s linear infinite;display:flex;align-items:center;justify-content:center;color:#e9e1d5;font-size:4rem}
@media(prefers-reduced-motion:reduce){.bust__in{animation:none}}`,
    body: `  <p class="lead">全站换成纸色。3D 胸像刚接上，旋转还是平面的。</p>
  <section class="block"><h2>卷首</h2><div class="bust"><div class="bust__in">大</div></div><p class="muted">平面图像绕竖轴旋转。</p></section>`,
  },
  {
    slug: 'v4-1', version: '4.1', date: '2026.11', title: '文案重做',
    nav: ['首页', '学习', '代码', '阅读', '关于'],
    body: `  <p class="lead">把书评和学习记录改得更像自己写的。</p>
  <section class="block"><h2>三体</h2><p>看完那天正好停电，躺在床上把最后几章想了一遍。比书里的解释更乱，但记得住。</p></section>
  <section class="block"><h2>第一次 ping 通</h2><p>拓扑图错了三次。第四次才发现是网关写反了。</p></section>`,
  },
  {
    slug: 'v4-2', version: '4.2', date: '2026.11', title: '加了实验页',
    nav: ['首页', '学习', '代码', '阅读', '实验', '关于'],
    extraCss: `.dots{display:flex;flex-wrap:wrap;gap:.5rem;padding:1rem 0}.dots i{width:8px;height:8px;border-radius:50%;background:${C.olive};display:block;animation:pulse 2.4s ease-in-out infinite}.dots i:nth-child(3n){animation-delay:.4s}.dots i:nth-child(4n){animation-delay:.9s}@keyframes pulse{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1.25)}}@media(prefers-reduced-motion:reduce){.dots i{animation:none}}`,
    body: `  <p class="lead">粒子场、滚动叙事和海报生成器搬进主站。</p>
  <div class="dots">${'<i></i>'.repeat(48)}</div>
  <p class="muted">三个效果放在单独一页，颜色沿用主站的纸色和橄榄绿。</p>`,
  },
  {
    slug: 'v4-3', version: '4.3', date: '2026.11', title: '逐条改文案',
    nav: ['首页', '学习', '代码', '阅读', '关于'],
    extraCss: `.fixlist{list-style:none;counter-reset:f;padding:0}.fixlist li{counter-increment:f;padding:.55rem 0;border-bottom:1px solid ${C.line};font-size:.92rem}.fixlist li::before{content:counter(f) ". ";color:${C.olive};font-family:ui-monospace,monospace}`,
    body: `  <p class="lead">按清单改了 40 处，去掉模板化的说法。</p>
  <ol class="fixlist"><li>「通过本项目」改成「做这个站的时候」</li><li>「深刻理解」改成具体的错和怎么改的</li><li>删除所有「具有重要意义」</li><li>把换行过密的段落合并</li></ol>
  <p class="muted">以上只列了前四条。原文案清单共 40 条。</p>`,
  },
  {
    slug: 'v4-4', version: '4.4', date: '2026.11', title: '核查修复与档案页',
    nav: ['首页', '学习', '代码', '阅读', '实验', '档案', '关于'],
    extraCss: `.mini{list-style:none;padding:0;font-family:ui-monospace,monospace;font-size:.82rem}.mini li{padding:.4rem 0;border-bottom:1px solid ${C.line}}`,
    body: `  <p class="lead">修了标题映射和回归脚本，旧版直接嵌进站里。</p>
  <ul class="mini"><li>2022.11 · 0.1 · 只有一个标题</li><li>2023.05 · 0.4 · 中考前的那一版</li><li>2024.02 · 1.2 · 有了第一个 JS</li><li>2025.11 · 2.5 · 高三上，只改了一段话</li><li>2026.11 · 4.4 · 档案页上线</li></ul>
  <p class="muted">档案页把旧版做成独立 HTML，点开就在当前页面里看。这一版把时间线补齐了。</p>`,
  },
  {
    slug: 'v4-5', version: '4.5', date: '2026.11', title: '修深链',
    nav: ['首页', '学习', '代码', '阅读', '实验', '档案', '关于'],
    body: `  <p class="lead">内页刷新不再是 404，分享出去的地址能打开了。</p>
  <p>每个页面除了目录形态，还带着独立的静态入口。别人点开链接，看到的还是那一页，不是首页。</p>
  <section class="block"><h2>修了什么</h2><p class="muted">详情页的静态入口、标签页标题、站内路径口径。改完又逐条点了一遍。</p></section>`,
  },
  {
    slug: 'v4-6', version: '4.6', date: '2026.11', title: '旧版全搬进来',
    nav: ['首页', '学习', '代码', '阅读', '实验', '档案', '关于'],
    body: `  <p class="lead">二十六个版本都放进了档案页，一个域名装完。</p>
  <p>从初三那个只有一个标题的网页，到现在。中间停过两次，一次中考，一次高考。每一版都能点开看。</p>
  <section class="block"><h2>档案页</h2><p class="muted">版本时间线做成了刻度，按年分组；旧站页面嵌在站内，不跳出去。</p></section>`,
  },
  {
    slug: 'v4-7', version: '4.7', date: '2026.11', title: '地址收口',
    nav: ['首页', '学习', '代码', '阅读', '实验', '档案', '关于'],
    body: `  <p class="lead">所有页面统一成带斜杠的地址，档案里的字体抽出来共用。</p>
  <p>以前一半带斜杠一半不带，同一个页面对外有两个地址。这一版统一成目录形态，分享出去的链接不会再拐到别处。</p>
  <section class="block"><h2>顺便瘦了</h2><p class="muted">档案里每个版本都各自带一份字体。抽到一处共用，几十个页面少下一堆重复文件。</p></section>`,
  },
  {
    slug: 'v4-8', version: '4.8', date: '2026.11', title: '旧站点也能点',
    nav: ['首页', '学习', '代码', '阅读', '实验', '档案', '关于'],
    body: `  <p class="lead">以前每版只有一页，导航点不动；补成每版都有自己的几个页面。</p>
  <p>点开一版旧站，能看到它的首页、学习、代码、阅读、实验、档案和关于。内容按描述重写，不是当年的原样。</p>
  <section class="block"><h2>为什么补</h2><p class="muted">导航里的字摆着却点不了，看着像坏的。补完以后每一版都能往里走两层。</p></section>`,
  },
  {
    slug: 'v4-9', version: '4.9', date: '2026.11', title: '按审查改了一轮',
    nav: ['首页', '学习', '代码', '阅读', '实验', '档案', '关于'],
    body: `  <p class="lead">键盘能画方框了，样式拆开加载，首页补了结构化数据。</p>
  <ol class="fixlist"><li>实验页的画布用 Tab 能进去，回车也能画</li><li>样式表按页面拆开，不再一份全站加载</li><li>图片写上宽高，加载时不跳动</li><li>首页补 WebSite 与 Person 的结构化数据</li></ol>
  <p class="muted">以上只列了前四条。审查建议共十几条，逐条改完又跑了一遍检查脚本。</p>`,
  },
  {
    slug: 'v5-0', version: '5.0', date: '2026.12', title: '关于页那只眼睛',
    nav: ['首页', '学习', '代码', '阅读', '实验', '档案', '关于'],
    extraCss: `.eye-hint{font-family:ui-monospace,monospace;font-size:.8rem;color:${C.line};letter-spacing:.08em}`,
    body: `  <p class="lead">眼睛挪到右上角，盯着光标看；边上裂了。</p>
  <p>以前它躺在正文中间，一张规规矩矩的图版。现在贴着右上角的边，像有人从屏幕外面挤进来，还留着裂缝。</p>
  <p class="eye-hint">光标移到哪，它就往哪看。</p>
  <section class="block"><h2>档案一起搬</h2><p class="muted">时间轴补上了 4.7 到 5.0，最后一格是这一版。以后每改一次站，这里同步加一格。</p></section>`,
  },
]

const SHARED = join(DEST, '_shared')
mkdirSync(SHARED, { recursive: true })
copyFileSync(FONT_SRC, join(SHARED, 'alegreya-latin.woff2'))

let pagesWritten = 0
for (const p of pages) {
  const dir = join(DEST, p.slug)
  mkdirSync(dir, { recursive: true })

  writeFileSync(join(dir, 'index.html'), shell({ ...p, activeNav: '首页' }), 'utf-8')
  pagesWritten++

  for (const navName of p.nav) {
    if (navName === '首页') continue
    const file = NAV_FILES[navName]
    writeFileSync(join(dir, file), shell({
      version: p.version, date: p.date, title: navName, nav: p.nav,
      activeNav: navName, body: SUB_BODY[navName],
      extraCss: p.extraCss || '', bg: p.bg, color: p.color, muted: p.muted,
      line: p.line, accent: p.accent, wash: p.wash,
    }), 'utf-8')
    pagesWritten++
  }
}
console.log(`[gen-archives] 已生成 ${pages.length} 个版本、${pagesWritten} 个可点开页面（含子页面），字体共享于 _shared/`)
