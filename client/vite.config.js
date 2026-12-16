import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const clientRoot = fs.realpathSync(path.dirname(fileURLToPath(import.meta.url)))

export default defineConfig(({ command }) => {
  // Use '/' on Vercel/Netlify root deployments and '/codepath/' on GitHub Pages (bharg6368vr/codepath)
  const defaultBuildBase = process.env.VERCEL || process.env.NETLIFY ? '/' : '/codepath/'

  return {
    root: clientRoot,
    base: process.env.VITE_BASE_URL || (command === 'build' ? defaultBuildBase : '/'),

    plugins: [react(), tailwindcss()],

    server: {
      port: 5173,
      historyApiFallback: true,
      proxy: {
        '/api': {
          target: 'http://localhost:4000',
          changeOrigin: true,
        },
      },
    },
  }
})
