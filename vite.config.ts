import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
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
      // Relative images go through vite-imagetools, so they're resized and compressed at build time.
      const imports: string[] = []
      const parts = html.split(/(<img\b[^>]*?\ssrc=")(?![a-z]+:|\/)([^"]+)(")/)
      const expr = parts
        .map((part, i) => {
          if (i % 4 !== 2) return JSON.stringify(part)
          imports.push(`import __img${imports.length} from ${JSON.stringify(`./${part}?w=1200&withoutEnlargement&format=webp`)}`)
          return `__img${imports.length - 1}`
        })
        .join(' + ')
      return { code: `${imports.join('\n')}\nexport default { data: ${JSON.stringify(data)}, html: ${expr} }`, map: null }
    },
  }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function staticRoutes(): Plugin {
  let outDir = 'dist'
  return {
    name: 'static-routes',
    apply: 'build',
    configResolved(c) {
      outDir = c.build.outDir
    },
    closeBundle() {
      const shell = readFileSync(join(outDir, 'index.html'), 'utf8')
      const page = (route: string, title?: string, description?: string) => {
        let html = shell
        if (title) html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)} · Gian-Luca Fenocchi</title>`)
        if (description) html = html.replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`)
        const file = join(outDir, `${route}.html`)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, html)
      }
      page('projects', 'Projects')
      page('work', 'Projects')
      for (const file of readdirSync('src/content/projects').filter((f) => f.endsWith('.md') && !f.startsWith('_'))) {
        const m = readFileSync(join('src/content/projects', file), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)
        const fm = m ? (parse(m[1]) ?? {}) : {}
        if (fm.draft) continue
        page(`projects/${file.replace(/\.md$/, '')}`, fm.title ? String(fm.title) : undefined, fm.summary ? String(fm.summary) : undefined)
      }
      page('photography', 'Photography')
      for (const d of readdirSync('src/content/photography', { withFileTypes: true })) {
        if (d.isDirectory() && !d.name.startsWith('_')) page(`photography/${d.name}`)
      }
      writeFileSync(join(outDir, '404.html'), shell)
    },
  }
}

export default defineConfig({
  base,
  plugins: [markdown(), react(), tailwindcss(), imagetools(), staticRoutes()],
})
