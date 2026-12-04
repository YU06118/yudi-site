import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const PLACEHOLDER_SITE = 'https://yudi.example.com'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const site = (env.VITE_SITE_URL || PLACEHOLDER_SITE).replace(/\/$/, '')
  return {
    plugins: [
      react(),
      {
        name: 'inject-site-url',


        transformIndexHtml(html: string) {
          return html.replaceAll(PLACEHOLDER_SITE, site)
        },
      },
    ],
    base: env.VITE_BASE || '/',
    server: { host: '127.0.0.1', port: 5173 },
  }
})
