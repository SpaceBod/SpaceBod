import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import './styles.css'
import './theme'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Navigate } from 'react-router'
import { Projects } from './pages/Projects'
import { ProjectPage } from './pages/Project'
import { Photography } from './pages/Photography'
import { AlbumPage } from './pages/Album'
import { NotFound } from './pages/NotFound'

const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { index: true, element: <Home /> },
        { path: 'projects', element: <Projects /> },
        { path: 'projects/:slug', element: <ProjectPage /> },
        { path: 'work/*', element: <Navigate to="/projects" replace /> },
        { path: 'photography', element: <Photography /> },
        { path: 'photography/:album', element: <AlbumPage /> },
        { path: '*', element: <NotFound /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' },
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
