import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createKobisMiddleware } from './server/kobisMiddleware.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const { KOBIS_API_KEY } = loadEnv(mode, process.cwd(), 'KOBIS_')
  const kobisApi = {
    name: 'kobis-api',
    configureServer(server) {
      server.middlewares.use(createKobisMiddleware(KOBIS_API_KEY))
    },
    configurePreviewServer(server) {
      server.middlewares.use(createKobisMiddleware(KOBIS_API_KEY))
    },
  }

  return {
    plugins: [react(), kobisApi],
    server: {
      host: 'localhost',
      port: 5173,
      strictPort: true,
      open: process.env.EXAMPLE_NO_OPEN !== '1',
      watch: {
        ignored: ['**/src/img/img.webp'],
      },
    },
  }
})
