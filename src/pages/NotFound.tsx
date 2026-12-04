import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container container--narrow page notfound">
      <p className="label">404 / Not Found</p>
      <h1 className="page-title">这一页没有留余地</h1>
      <p className="lead">你找的页面不在这里。也许它去了别的目录。</p>
      <p><Link to="/">回到首页 →</Link></p>
    </div>
  )
}
