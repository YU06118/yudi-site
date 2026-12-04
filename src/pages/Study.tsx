import { courses, learningPath, studyEssay } from '../data/study'
import { Reveal } from '../components/Reveal'
import { Figure } from '../components/Figure'

export default function Study() {
  return (
    <div className="container page">
      <header className="page-head">
        <p className="label">02 / Study</p>
        <h1 className="page-title">学习与课程</h1>
        <p className="lead page-lead">入学两个月，上课能听懂一半，实验经常卡住。</p>
      </header>

      {}
      <div className="asym-4-8 grid-12 section">
        <aside className="section-aside">
          <p className="label">本文目录</p>
          <ol className="toc">
            <li><a href="#essay">一点想法</a></li>
            <li><a href="#courses">当前课程</a></li>
            <li><a href="#path">学习路线</a></li>
          </ol>
          <p className="label section-aside__note">HCIA · 电路 · C 语言</p>
        </aside>

        <div className="section-main">
          <section id="essay" className="prose">
            <p className="label">随笔</p>
            <h2>{studyEssay.title}</h2>
            <p className="lead">{studyEssay.subtitle}</p>
            {studyEssay.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            <div className="divider" aria-hidden="true">* * *</div>
          </section>

          <section id="courses" className="section--tight">
            <p className="label">在上的课</p>
            <h2 className="section-h">当前课程</h2>
            <div className="course-list">
              {courses.map((course, i) => (
                <Reveal key={course.code} delay={i * 50} className="course">
                  <div className="course__head">
                    <span className="mono course__code">{course.code}</span>
                    <span className={`course__status status--${course.status}`}>{course.status}</span>
                  </div>
                  <h3 className="course__name">{course.name}</h3>
                  <p className="course__note">{course.note}</p>
                  <div className="progress" role="progressbar" aria-valuenow={course.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`${course.name}进度`}>
                    <span style={{ width: `${course.progress}%` }} />
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          <section id="path" className="section--tight">
            <p className="label">我的进度</p>
            <h2 className="section-h">写过 → 正在学 → 想学</h2>
            <div className="path-grid">
              {learningPath.map((stage, i) => (
                <Reveal key={stage.stage} delay={i * 60} className="path-card">
                  <span className="mono path-card__no">{stage.stage}</span>
                  <h3 className="path-card__title">{stage.title}</h3>
                  <ul>
                    {stage.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </Reveal>
              ))}
            </div>
          </section>

          {}
          <Figure caption="课程笔记（示意图，拍了照片再换）" label="图版">
            <div className="plate-placeholder" aria-hidden="true">
              <span className="plate-placeholder__glyph">学</span>
              <span className="mono plate-placeholder__meta">笔记 · 2026 秋</span>
            </div>
          </Figure>
        </div>
      </div>
    </div>
  )
}
