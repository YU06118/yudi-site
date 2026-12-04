import { Link } from 'react-router-dom'
import { codeSnippet } from '../data/code'
import { site } from '../data/site'

export default function SnippetPost() {
  return (
    <article className="container page article-page">
      <header className="article-head">
        <p className="label"><Link to="/code/">代码</Link> / 片段 / 全文</p>
        <h1 className="article-title">{codeSnippet.label}</h1>
        <p className="article-sub">{codeSnippet.caption}</p>
        <div className="article-meta mono">
          <span>{site.author}</span>
          <span>2026.10</span>
          <span>约 2 分钟</span>
        </div>
      </header>

      <div className="article-plate" aria-hidden="true">
        <span className="article-plate__glyph">虫</span>
        <span className="mono article-plate__label">YUDI · SNIPPET</span>
      </div>

      <div className="article-body prose">
        <p>这段是从贪吃蛇里摘出来的。当时蛇会从右边穿到左边，我盯着画面看了半天，还以为是清屏函数有问题。</p>
        <p>后来在循环里打印 nextX，看着它从 29 跳到 30，又从 0 冒出来，才知道是边界判断写漏了。坐标最大只到 WIDTH-1，我却写成了等于 WIDTH 才算越界。</p>
        <p>现在这几行是对的。完整的贪吃蛇放在另一个页面，连怎么读方向键、蛇身怎么挪都在里面，可以一起看。</p>
        <div className="divider" aria-hidden="true">* * *</div>
        <p><Link to="/code/snake/">去看贪吃蛇完整代码 →</Link></p>
      </div>

      <section className="article-code" id="full-code">
        <h2>判断撞墙的那几行</h2>
        <pre><code>{codeSnippet.code}</code></pre>
      </section>
    </article>
  )
}
