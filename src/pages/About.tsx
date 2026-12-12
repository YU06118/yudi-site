import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { Icon } from '../components/Icon'
import { Figure } from '../components/Figure'
import BustStage from '../components/BustStage'
import { EyeIntrusion } from '../components/EyeIntrusion'

const tools = [
  { name: 'VS Code', url: 'https://code.visualstudio.com/', note: '每天开得最多的软件；插件装了一堆，常用的没几个。' },
  { name: 'Git', url: 'https://git-scm.com/', note: '会 add、commit、push；冲突还在查。' },
  { name: 'Obsidian', url: 'https://obsidian.md/', note: '课上记的东西都丢进去，双链用得不多。' },
  { name: 'Vite', url: 'https://vite.dev/', note: '这个站用它打包；报错的时候还得查。' },
]

function CopyEmail() {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number>(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    const text = site.email
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      <button
        type="button"
        className={`copy-email${copied ? ' is-copied' : ''}`}
        onClick={copy}
        title="复制邮箱地址"
        aria-label={copied ? '邮箱地址已复制' : '复制邮箱地址'}
      >
        <Icon name={copied ? 'check' : 'copy'} size={16} />
        <span>{copied ? '已复制' : '复制邮箱'}</span>
      </button>
      <span className="sr-only" role="status">{copied ? '邮箱地址已复制' : ''}</span>
    </>
  )
}

export default function About() {



  return (
    <div className="about-shell">
      <EyeIntrusion />

      <div className="container page about-page">
      <header className="page-head">
        <p className="label">09 / About</p>
        <h1 className="page-title">关于与联系</h1>
      </header>

      <div className="container container--narrow prose about-body">
        <p>
          我是 {site.author}，{site.identity}。站名是“余地”。没什么典故，就是觉得事情别排太满。
        </p>
        <p>
          现在学网络、电路和 C 语言，都学得一般；这个站用来放笔记和做过的东西。
        </p>

        <div className="bust-figure">
          <Figure
            label="图版 01"
            caption="网上找的石膏像扫描件，做成了半调网点。它会慢慢转，鼠标放上去，点会散开。"
          >
            <BustStage
              src={`${import.meta.env.BASE_URL}bust/david-bust.webp`}
              model={`${import.meta.env.BASE_URL}bust/david-bust.glb`}
              alt="米开朗基罗大卫石膏胸像的三维模型，半调网点处理的图版"
            />
          </Figure>
        </div>

        <h2>联系方式</h2>
        <div className="contact-list">
          <a href={site.github} target="_blank" rel="noreferrer noopener">
            <Icon name="github" size={18} /> <span className="mono">{site.githubHandle}</span>
            <span className="contact-list__hint">GitHub</span>
          </a>
          <a href={`mailto:${site.email}`}>
            <Icon name="mail" size={18} /> <span className="mono">{site.email}</span>
            <span className="contact-list__hint">Email</span>
          </a>
          <CopyEmail />
        </div>

        <h2>常用工具</h2>
        <ul className="tool-list">
          {tools.map((tool) => (
            <li key={tool.name}>
              <a
                className="tool-list__name mono"
                href={tool.url}
                target="_blank"
                rel="noreferrer noopener"
                title={`打开 ${tool.name} 官网`}
              >
                {tool.name}
                <span className="sr-only">（在新窗口打开官网）</span>
              </a>
              <span className="tool-list__note">{tool.note}</span>
            </li>
          ))}
        </ul>

        <div className="divider" aria-hidden="true">* * *</div>

        <p className="about-archive">
          站里有一部分是示例内容（书评、学习进度），后面会陆续换成真的记录。
        </p>
        <p className="about-archive">
          旧版都放在<Link to="/archive/">档案</Link>里。
        </p>
      </div>
      </div>
    </div>
  )
}
