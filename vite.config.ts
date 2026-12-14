import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { imagetools } from 'vite-imagetools'
import { parse } from 'yaml'
import { marked } from 'marked'

const base = process.env.BASE_PATH ? process.env.BASE_PATH.replace(/\/?$/, '/') : '/'

function markdown(): Plugin {
  return {
    name: 'markdown',
    transform(code, id) {
      if (!id.endsWith('.md')) return
      const m = code.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
      const data = m ? (parse(m[1]) ?? {}) : {}
      const html = marked.parse(m ? m[2] : code, { async: false })
      return { code: `export default ${JSON.stringify({ data, html })}`, map: null }
    },
  }
}

export default defineConfig({
  base,
  plugins: [markdown(), react(), tailwindcss(), imagetools()],
})
