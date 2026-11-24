/**
 * MÜVƏQQƏTİ dev aləti (yalnız `npm run dev` zamanı işləyir, build-ə düşmür).
 * Məhsul fotolarını yüksək keyfiyyətli orijinallardan hazırlamaq üçün:
 *   GET  /__src?u=<url>        — xarici şəkli serverdən gətirir (brauzerdə CORS problemi olmasın)
 *   POST /__save?name=<fayl>   — hazır şəkli public/products/ qovluğuna yazır
 * Fotolar hazırlandıqdan sonra bu fayl və vite.config.ts-dəki qoşulma silinə bilər.
 */
import fs from 'node:fs'
import path from 'node:path'

const HOSTS = ['heliosglass.ru', 'glass-decor.ru', 'luchglass.ru', 'caspian-global-trading-sigma.vercel.app', 'static.tildacdn.com']

/** @returns {import('vite').Plugin} */
export default function photoStudio() {
  return {
    name: 'photo-studio',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__src', async (req, res) => {
        try {
          const u = new URL(req.url ?? '', 'http://x').searchParams.get('u') ?? ''
          if (!HOSTS.includes(new URL(u).hostname)) { res.statusCode = 400; res.end('host'); return }
          const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' } })
          res.statusCode = r.status
          res.setHeader('content-type', r.headers.get('content-type') ?? 'image/jpeg')
          res.end(Buffer.from(await r.arrayBuffer()))
        } catch (e) { res.statusCode = 500; res.end(String(e)) }
      })
      server.middlewares.use('/__save', (req, res) => {
        const name = new URL(req.url ?? '', 'http://x').searchParams.get('name') ?? ''
        if (req.method !== 'POST' || !/^[a-z0-9-]+(\/[a-z0-9.-]+)?\.(webp|json|png|jpg)$/.test(name) || name.includes('..')) { res.statusCode = 400; res.end('bad'); return }
        const chunks = []
        req.on('data', (c) => chunks.push(c))
        req.on('end', () => {
          // name: "1696.webp" → public/products/ ; "catalog/rs-081-1.webp" → public/catalog/
          const sub = name.includes('/') ? name.split('/')[0] : 'products'
          const file = name.includes('/') ? name.split('/')[1] : name
          const dir = path.resolve(server.config.root, 'public', sub)
          fs.mkdirSync(dir, { recursive: true })
          fs.writeFileSync(path.join(dir, file), Buffer.concat(chunks))
          res.end('ok')
        })
      })
    },
  }
}
