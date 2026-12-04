import { Link } from 'react-router-dom'
import type { JournalPost } from '../data/journal'
import { Reveal } from './Reveal'
import { Icon } from './Icon'

export function JournalCard({ post, index = 0 }: { post: JournalPost; index?: number }) {
  return (
    <Reveal as="article" delay={index * 60} className="jcard">
      <div className="jcard__plate">
        <span className="jcard__glyph" aria-hidden="true">{post.glyph}</span>
        <span className="label jcard__cat">{post.category}</span>
      </div>
      <div className="jcard__body">
        <h3 className="jcard__title">
          <Link to={`/journal/${post.slug}/`}>{post.title}</Link>
        </h3>
        <p className="jcard__sub">{post.subtitle}</p>
        <p className="jcard__excerpt">{post.excerpt}</p>
        <div className="jcard__foot">
          <span className="mono">{post.date}</span>
          <span className="mono">{post.readingTime}</span>
          <Link to={`/journal/${post.slug}/`} className="jcard__more mono">
            阅读 <Icon name="arrow" size={14} />
          </Link>
        </div>
      </div>
    </Reveal>
  )
}
