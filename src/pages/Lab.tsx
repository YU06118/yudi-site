import '../styles/lab.css'
import { site } from '../data/site'
import { Icon } from '../components/Icon'
import { Reveal } from '../components/Reveal'
import { Figure } from '../components/Figure'
import { ParticleField } from '../components/lab/ParticleField'
import { StoryCanvas } from '../components/lab/StoryCanvas'
import { PosterStudio } from '../components/lab/PosterStudio'

const chapters = [
  {
    no: '01',
    title: '钱散在各处',
    text: '早饭六块，地铁四块，一杯奶茶十五。单看都不心疼，月底一加，数字有点吓人。',
    hint: '图上的每个点，是一笔没记下来的开销，位置是随手撒的。',
    kind: 'scatter' as const,
  },
  {
    no: '02',
    title: '记一笔，两步',
    text: '金额、分类、保存。没有必填的备注，也不用翻二级菜单。想记的时候，两下就完了。',
    hint: '点往中间聚，一笔一笔落到同一个月里。',
    kind: 'stream' as const,
  },
  {
    no: '03',
    title: '月底看得懂',
    text: '哪一类花得最多，哪一周超了，图上直接能看出来，不用自己算。',
    hint: '简记想做的差不多就这些。',
    kind: 'bars' as const,
  },
]

export default function Lab() {
  return (
    <div className="container page lab-page">
      <header className="page-head lab-head">
        <div>
          <p className="label">09 / Lab</p>
          <h1 className="page-title">视觉实验</h1>
          <p className="lead page-lead">给简记做的一页概念演示。没用图片，全是代码画出来的。</p>
        </div>
        <a className="lab-repo" href={site.github + '/jianji'} target="_blank" rel="noreferrer noopener">
          <Icon name="github" size={16} />
          <span className="mono">{site.githubHandle}/jianji</span>
          <span className="sr-only">（在新窗口打开 GitHub 仓库）</span>
          <span aria-hidden="true">↗</span>
        </a>
      </header>

      <section className="section section--tight">
        <div className="asym-4-8 grid-12">
          <aside className="section-aside">
            <p className="label">关于这页</p>
          </aside>
          <div className="section-main">
            <p>
              这页的东西最早是个单独的演示，后来搬了进来。做的时候要求自己只用站里已有的颜色，别另开一套；
              图片一张没用，图都是浏览器当场画的。
            </p>
            <p>鼠标在图版上移一移、点一下；手机上用手指划。</p>
            <Figure caption="墨点粒子场 · 鼠标聚拢与点击涟漪" label="图版">
              <div className="lab-particle-wrap">
                <ParticleField />
              </div>
            </Figure>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="label">三段叙事</p>
            <h2 className="section-h">把记账这件事，画一遍</h2>
          </div>
        </div>
        <div className="lab-chapters">
          {chapters.map((ch, i) => (
            <Reveal key={ch.no} delay={i * 60}>
              <article className="lab-chapter">
                <div className="lab-chapter__media">
                  <StoryCanvas kind={ch.kind} />
                </div>
                <div className="lab-chapter__text">
                  <span className="mono lab-chapter__no">{ch.no} / 03</span>
                  <h3>{ch.title}</h3>
                  <p>{ch.text}</p>
                  <p className="lab-chapter__hint">{ch.hint}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="label">能玩的部分</p>
            <h2 className="section-h">生成一张海报</h2>
          </div>
        </div>
        <div className="asym-4-8 grid-12">
          <aside className="section-aside">
            <p>
              四种构图、三种配色，密度能拉。种子一样，画出来就一样；换一个种子，就是另一张。
              想留就下载 PNG。
            </p>
          </aside>
          <div className="section-main">
            <PosterStudio />
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="prose">
          <p className="label">源码</p>
          <h2 className="section-h">想看怎么写的</h2>
          <p>
            这个演示的源文件和这个站放在一起，简记各端的仓库在 GitHub 上。
            多端总导航在 <a href={site.github + '/jianji'} target="_blank" rel="noreferrer noopener">YU06118/jianji</a>，
            从那里能进到小程序、Windows、macOS 和 Android 各端。
          </p>
          <p className="lab-enote">
            <Icon name="github" size={14} /> 页面上的数字是编的，只看排版。
          </p>
        </div>
      </section>
    </div>
  )
}
