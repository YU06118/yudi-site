# 余地 YUDI · 亮纸编辑风个人站

计算机专业大一新生 TDavid 的个人站。把 13 个经典网站的设计语言研究（见 `../yudi-site/余地YUDI-设计语言研究报告.md`）提炼成一套设计令牌后落地。

与旧站（`../yudi-site/余地YUDI/`）**同名但独立**：共享自托管 Alegreya 字体与令牌化方法论，视觉与代码完全另起。旧站文件未做任何改动。

## 品牌识别手册的关系

用户提供了一份独立的《余地·YUDavid 品牌识别手册》（PPTX，6 页），规定了墨/纸/雾/铜四色、思源宋体/MiSans/Oranienbaum 字体、以及方框开口右上角 + 古铜印点的标志。

按用户决策采取的关系是：
- **网站界面维持亮纸编辑风不改动**（橄榄绿强调色；站名统一为 `余地 YUDAVID`，与品牌手册一致）
- **Logo 已植入**：报头、首页 hero、页脚均使用 `src/components/Logo.tsx`；独立 SVG 三版本在 `public/logo/`
- **新增第 8 页「标志解读」**（`/identity`）：完整呈现 Logo 释义、三版本、四色体系、字体规范、延展规范
- **Alegreya / Oranienbaum 已自托管**（`public/fonts/`，SIL OFL 1.1，许可全文见 `public/fonts/OFL.txt`）；品牌四色令牌 `--brand-*` 已声明，仅用于标志页
- **MiSans** 未全量引入（中文字体分片体积约 23MB，成本过高），字体栈中已声明让其在本机安装时自动生效，未装则回退系统 sans

品牌色与网站界面色的并置，在 `/identity` 页有明确说明，不构成规范冲突。

## 快速开始

```bash
npm install       # 首次运行
npm run dev       # 开发预览 → http://127.0.0.1:5173/
npm run build     # 类型检查 + 生产构建 → dist/
npm run preview   # 预览构建产物
npm run typecheck # 仅类型检查
```

## 技术栈

Vite 7 + React 19 + TypeScript 5 + react-router-dom 7；关于页的 3D 胸像用 three.js 0.187（第 4 个运行时依赖，独立 chunk 懒加载）。无 UI 库、无图标库、无动画库、**无 CDN 外链**。图标为内联 SVG，字体自托管在 `public/fonts/`，3D 模型与解码器随构建本地打包。

### 关于页胸像（v3.8 加载优化）

- **真三维**：`src/components/HalftoneBust.tsx` 用 three.js 加载大卫石膏胸像 GLB（`public/bust/david-bust.glb`，CC0，米开朗基罗原作 1899 年翻模扫描），渲染到离屏纹理后用半调 shader 采样成暖白网点；模型绕竖轴逆时针自转（18 秒一圈），不再有 v3.4 把平面照片转 90° 压成窄带的问题
- **持续自转（v3.7）**：手指 / 光标进入图版后只触发消散镜头，**雕像继续转**，不再暂停；旋转角用已钳制的 `dt` 累加，页面切回时不会跳帧
- **跟手（v3.7）**：消散交互期间跑满原生刷新率（原先硬限 30fps 是卡顿主因），跟随时间常数 30ms → 12ms，镜头开合 120ms → 70ms
- **来源授权**：模型来自 Zenodo record 22010411（原始资料 SMK / Statens Museum for Kunst，CC0）；授权与来源说明见 `public/bust/LICENSE.txt`
- **加载优化（v3.8）**：three.js 拆到 `HalftoneBust-*.js` 独立 chunk，About 路由包 642KB → 3.78KB；模型 881KB → 198KB（纹理 2048→1024 + WebP，几何用 meshopt）；解码器从 279KB Draco wasm 改为随 chunk 打包的 25KB meshopt，消除串行等待；`BustStage` 先用轻量 2D 半调帧铺满，3D 就绪后交叉淡入；`/assets`、`/bust` 配置 immutable 长缓存
- **性能（v3.7，v3.8 保留）**：噪声哈希改用无 `sin` 的整数哈希（每像素省 24 次 `sin`），fbm 3 → 2 octave；镜头以外像素跳过整段噪声计算；3D 离屏纹理按 70% 采样（像素量降 51%）；手机 DPR 上限 2 → 1.5；无人交互时 24fps 省电；`prefers-reduced-motion` 与省流模式只画静态帧；组件卸载时释放全部 GPU 资源
- **兜底**：`public/bust/david-bust.webp` 为静态图，WebGL 不可用或模型加载失败时显示；加载期由 `BustPreview` 把它画成半调网点，不再是「只有照片」的空窗

### 两栏详情页（v4.0）

- **作品 / Works**：`/code` 的五张卡片都能点进 `/code/<slug>`，每页有正文和完整代码（贪吃蛇 C 源码、记账本 C 源码、设计令牌、递归练习、VRP 配置）；下方代码片段另有 `/code/snippet` 专页
- **书架 / Shelf**：`/reading` 的六张书卡都能点进 `/reading/<slug>`；读完的写真实感受，标「想读」的如实写还没读，不编造阅读经历
- 12 条新路由已同步到 sitemap 与构建期独立 meta（全站 23 份）

## 设计语言来源

| 手法 | 来源站 |
|---|---|
| 暖玫瑰木 / 羊皮纸纸面色阶 | Typewolf / Lapham's Quarterly |
| 单一橄榄绿强调色 `#496631` | A Working Library |
| 1128px / 12 栏栅格、报头下沉、白卡纸装裱 | Typewolf |
| 4/8 不对称、2px 下划线、窄栏 | A Working Library |
| 分类即导航、图注 chip | Lapham's Quarterly |
| `3fr 7fr 3fr` 出血三栏 | Public Domain Review |
| filter-first 筛选、标签计数 | Fonts In Use |
| `* * *` 分隔符、0.4s cubic-bezier | Craig Mod |
| 0.2s 克制微交互、无视差 | Frank Chimero |
| oldstyle-nums、首字下沉、字距令牌 | Letterform Archive / Typewolf |

单一强调色可通过改 `src/styles/tokens.css` 的 `--accent` 一个值整体切换（如换成 PDR 蓝 `#328cc1`）。

## 目录结构

```
src/data/        # 全部内容数据：site / study / code / reading / campus / journal
src/pages/       # 8 个主页面（含标志解读）+ 文章详情 + 404
src/components/  # 报头 / 移动导航 / 页脚 / 卡片 / 筛选 / 入场 / 图标
src/styles/      # tokens / typography / layout / reset / components
public/fonts/    # 自托管 Alegreya 可变字体（43KB，仅拉丁）
```

## 替换为你的真实信息

全部需要替换的内容集中在 `src/data/`，**改数据不用碰组件**。以下字段已按当前掌握的信息填好，带 TODO 的按需核对：

| 文件 | 字段 | 当前值 | 说明 |
|---|---|---|---|
| `site.ts` | `author` | `TDavid` | 本机 git config |
| `site.ts` | `email` | `a13662221963@163.com` | 本机 git config，TODO 可换 |
| `site.ts` | `github` / `githubHandle` | `YU06118` | GitHub 连接器核实 |
| `study.ts` | `courses` | HCIA 网络技术学习指南、电路基础、C 语言、高数 | 用户提供的课程，进度为示例值 TODO 可改 |
| `reading.ts` | `books` | 三体、球状闪电、基地、2001 太空漫游、沙丘、火星救援 | WebSearch 核实的公认科幻经典，书评示例 TODO 可改 |
| `campus.ts` | `clubs` / `timeline` | 计算机协会、ACM 集训队、军训/实验室/展示 | 符合大一身份的合理代写，**请按实际核对** |
| `journal.ts` | `posts` | 4 篇示例文章 | 正文为示例叙事，可整篇替换 |

站点标题与描述在 `index.html` 的 `<title>` 与 meta description。

## 部署

静态托管直接上传 `dist/` 全部内容。**SPA 路由回退已内置三平台配置**：

| 平台 | 配置 | 说明 |
|---|---|---|
| Vercel | `vercel.json`（已在仓库根） | rewrites 全部回退 `index.html` |
| Netlify | `netlify.toml`（已在仓库根） | `/* → /index.html 200` |
| GitHub Pages | `dist/404.html`（构建自动生成） | 404 时返回站点页，前端路由接管 |

`vite.config.ts` 的 base 由 `.env` 的 `VITE_BASE` 控制：
根域部署用 `/`，GitHub Pages 项目站用 `/<repo>/`。
base 不能用相对路径 `./`——两级路由（/journal/<slug>）会解析错资源目录。

## 分享与 SEO

- `index.html` 含 15 条 Open Graph / Twitter Card 标签（og 10 + twitter 5），微信/QQ/Twitter 分享显示卡片
- 分享图 `public/og-image.png`（1200×630，品牌方框开口 + 铜点风格）
- **上线前必改 `.env` 的 `VITE_SITE_URL` 为正式域名**（当前为占位 `https://yudi.example.com`）。构建期由 Vite 插件 + postbuild 脚本把域名注入到 canonical / og:url / og:image / twitter:image / robots.txt / sitemap.xml，一处配置全站生效。`.env` 不入 git（RISK-003），模板见 `.env.example`
- **每路由独立静态 meta**：postbuild 按 8 个静态页 + 1 个代码片段页 + 4 篇文章 + 5 个作品 + 6 本书生成带独立 title/description/canonical/og 的 `dist/<route>/index.html`，解决 SPA「所有子页都是首页副本」的 SEO 问题
- **内容声明**：作品、书评与学习进度中一部分为示例内容，关于页底部已注明「之后会陆续换成真实的记录」；以真实身份发布前请逐项核对（验收报告 BUG-002）
- 字体 `@font-face` 均带 `font-display: swap`；preload 的 `crossorigin` 是必需的（字体请求恒为 CORS 模式），已验证字体仅下载一次；`public/fonts/OFL.txt` 附 SIL OFL 1.1 许可
- SPA 内动态标题：路由切换时浏览器标签页标题自动更新（`Layout.tsx` 的 `titleFor`），与静态 meta 共用 `src/data/routes.ts` 元数据

## 测试

```bash
npm test           # typecheck + 生产冒烟（自带 preview server，无需手动开 dev）
npm run test:prod  # build + 生产冒烟（24 路由 × 3 视口 + 详情页正文/代码/链接/meta/静态 + 实验页/档案页专项，共 128 项）
npm run test:bust  # build + 3D 半调胸像专项（真 3D 自转/hover 不停转/WebGL/触摸/消散 22 项）
npm run test:load  # build + 4G 加载验收（正文后半调帧/3D 就绪/请求数/三档视口）
```

- `_prod_check.mjs`：375/768/1440 三档 × 24 路由 + 详情页正文/代码/空链接/编号/页脚/meta/静态 + 实验页画布/海报 + 档案页单 iframe/静态入口 + SPA 标题/首页 meta 回归，共 **128 项**
- `_bust_check.mjs`：3D 胸像专项 **22 项**（含真 3D 自转帧差与 hover 持续自转断言，已接入 npm script）
- `_load_check.mjs`：4G 模拟（11 Mbps / 150 ms）下 record 正文→半调→3D 就绪时序，验收标准 300 ms / 1.5 s
- `_overflow_check.mjs` / `_verify_changes.mjs`：开发期辅助脚本（需先 `npm run dev`，写死 5173）

## 便利交互

- 关于页邮箱"一键复制"按钮：Clipboard API + execCommand 回退，复制后 2s 显示"已复制"

## 无障碍与响应式

- 断点：1280 / 1024 / 900 / 768 / 480px，栅格 12→8→4→1 栏
- ≤768px 切汉堡抽屉：Esc 关闭、焦点陷阱、body 锁滚动、点击遮罩关闭
- Skip link、语义化标签、`:focus-visible`、每页唯一 h1
- `prefers-reduced-motion: reduce` 下关闭全部动效
- 正文 `#443235` on `#eae4df` ≈ 8.3:1，强调色 ≈ 5.4:1，均过 WCAG AA
