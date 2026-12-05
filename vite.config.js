import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { attachApi } from './server/devApi.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'scamshield-api',
        configureServer(server) {
          attachApi(server.middlewares, env)
        },
        configurePreviewServer(server) {
          attachApi(server.middlewares, env)
        },
      },
    ],
  }
})
