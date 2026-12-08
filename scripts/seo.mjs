// Post-build: one static HTML per route (own title, description, canonical, OG, H1 + intro text) + sitemap.xml + robots.txt
import fs from 'node:fs'
import { V } from '../src/views.js'
const SITE = (process.env.SITE_URL || 'https://pixora.joaslkj6.workers.dev').replace(/\/$/, '')
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const base = fs.readFileSync('dist/index.html', 'utf8')
const page = (key, v) => {
  const url = `${SITE}/${key}`, title = key ? `${v[1]} – PIXORA` : 'PIXORA – Free Image Converter, Compressor & Resizer'
  const desc = key ? v[2] : 'Convert HEIC, WebP, AVIF, PNG and JPG, compress images to a target size and resize them for social media. Free, private, in your browser.'
  return base.replaceAll('https://pixora.joaslkj6.workers.dev/, url).replaceAll('"https://pixora.joaslkj6.workers.dev/)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/(property="og:url" content=")[^"]*/, `$1${url}`)
    .replace('"url": "https://pixora.joaslkj6.workers.dev/"', `"url": "${url}"`)
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(name="description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace(/(og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(og:description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace('<h1 id="h1"></h1>', `<h1 id="h1">${esc(v[1])}</h1>`)
    .replace('<h2 id="ph"></h2>', `<h2 id="ph">${esc(v[1])}</h2>`)
    .replace('<div id="pt"></div>', `<div id="pt"><p>${esc(v[2])}</p></div>`)
}
for (const [key, v] of Object.entries(V)) {
  const html = page(key, v)
  if (!key) { fs.writeFileSync('dist/index.html', html); continue }
  fs.mkdirSync(`dist/${key}`, { recursive: true }); fs.writeFileSync(`dist/${key}/index.html`, html)
}
const urls = Object.keys(V).map(k => `<url><loc>${SITE}/${k}</loc></url>`).join('')
fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`)
fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`)
console.log('SEO pages generated:', Object.keys(V).length)
