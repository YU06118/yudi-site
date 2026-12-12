import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { Layout } from './components/Layout'
import Home from './pages/Home'
import RouteError from './pages/RouteError'

const Study = lazy(() => import('./pages/Study'))
const Code = lazy(() => import('./pages/Code'))
const Reading = lazy(() => import('./pages/Reading'))
const Campus = lazy(() => import('./pages/Campus'))
const Journal = lazy(() => import('./pages/Journal'))
const JournalPost = lazy(() => import('./pages/JournalPost'))
const CodePost = lazy(() => import('./pages/CodePost'))
const SnippetPost = lazy(() => import('./pages/SnippetPost'))
const BookPost = lazy(() => import('./pages/BookPost'))
const Identity = lazy(() => import('./pages/Identity'))
const About = lazy(() => import('./pages/About'))
const Lab = lazy(() => import('./pages/Lab'))
const Archive = lazy(() => import('./pages/Archive'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Knowledge = lazy(() => import('./pages/Knowledge'))
const KnowledgeLibrary = lazy(() => import('./pages/KnowledgeLibrary'))
const KnowledgeDoc = lazy(() => import('./pages/KnowledgeDoc'))

const Loading = () => <div className="route-loading mono">正在装载……</div>
const withSuspense = (node: React.ReactNode) => <Suspense fallback={<Loading />}>{node}</Suspense>

export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Home /> },
      { path: 'study', element: withSuspense(<Study />) },
      { path: 'code', element: withSuspense(<Code />) },
      { path: 'code/snippet', element: withSuspense(<SnippetPost />) },
      { path: 'code/:slug', element: withSuspense(<CodePost />) },
      { path: 'reading', element: withSuspense(<Reading />) },
      { path: 'reading/:slug', element: withSuspense(<BookPost />) },
      { path: 'campus', element: withSuspense(<Campus />) },
      { path: 'journal', element: withSuspense(<Journal />) },
      { path: 'journal/:slug', element: withSuspense(<JournalPost />) },
      { path: 'knowledge', element: withSuspense(<Knowledge />) },
      { path: 'knowledge/:library', element: withSuspense(<KnowledgeLibrary />) },
      { path: 'knowledge/:library/:doc', element: withSuspense(<KnowledgeDoc />) },
      { path: 'identity', element: withSuspense(<Identity />) },
      { path: 'about', element: withSuspense(<About />) },
      { path: 'lab', element: withSuspense(<Lab />) },
      { path: 'archive', element: withSuspense(<Archive />) },
      { path: '*', element: withSuspense(<NotFound />) },
    ],
  },
], {
  // GitHub Pages 项目页部署在子路径（/yudi-site/），路由需以 VITE_BASE 为 basename
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
})
