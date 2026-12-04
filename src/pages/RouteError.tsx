import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom'

export default function RouteError() {
  const err = useRouteError()
  const msg = isRouteErrorResponse(err)
    ? `${err.status} ${err.statusText}`
    : err instanceof Error ? err.message : '未知错误'

  return (
    <div className="container container--narrow page notfound" role="alert">
      <p className="label">500 / 出错了</p>
      <h1 className="page-title">这一页出了点问题</h1>
      <p className="lead">不是你的错。刷新一次，或者先回首页。</p>
      <p className="mono" style={{ color: 'var(--ink-faint)' }}>{msg}</p>
      <p><Link to="/">回到首页 →</Link></p>
    </div>
  )
}
