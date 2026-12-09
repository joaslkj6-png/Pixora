// Post-build: generate one SEO-ready HTML page per route, plus sitemap.xml and robots.txt.
import fs from 'node:fs'
import { V } from '../src/views.js'

const configuredSite = new URL(
  process.env.SITE_URL || 'https://pixora.joaslkj6.workers.dev'
)

if (configuredSite.protocol !== 'https:' || configuredSite.pathname !== '/' || configuredSite.search || configuredSite.hash) {
  throw new Error('SITE_URL must be an HTTPS origin only, for example https://pixora.example')
}

const SITE = configuredSite.origin
const escHtml = value => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const escXml = value => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;')

const base = fs.readFileSync('dist/index.html', 'utf8')

function updateJsonLd(html, url) {
  const scriptPattern = /(<script\s+type="application\/ld\+json">)([\s\S]*?)(<\/script>)/i
  const match = html.match(scriptPattern)

  if (!match) {
    throw new Error('Could not find the JSON-LD script in dist/index.html')
  }

  const data = JSON.parse(match[2])
  const items = Array.isArray(data) ? data : [data]
  const app = items.find(item => item && item['@type'] === 'WebApplication')

  if (!app) {
    throw new Error('Could not find the WebApplication object in JSON-LD')
  }

  app.url = url
  return html.replace(scriptPattern, `$1${JSON.stringify(data)}$3`)
}

function page(key, view) {
  const url = key ? `${SITE}/${key}/` : `${SITE}/`
  const title = key ? `${view[1]} – PIXORA` : 'PIXORA – Free Image Converter, Compressor & Resizer'
  const desc = key
    ? view[2]
    : 'Convert HEIC, WebP, AVIF, PNG and JPG, compress images to a target size and resize them for social media. Free, private, in your browser.'

  let html = base
  const replacements = [
    [/(<link\s+rel="canonical"\s+href=")[^"]*(")/i, `$1${url}$2`, 'canonical link'],
    [/(property="og:url"\s+content=")[^"]*(")/i, `$1${url}$2`, 'Open Graph URL'],
    [/(<title>)[\s\S]*?(<\/title>)/i, `$1${escHtml(title)}$2`, 'page title'],
    [/(name="description"\s+content=")[^"]*(")/i, `$1${escHtml(desc)}$2`, 'meta description'],
    [/(og:title"\s+content=")[^"]*(")/i, `$1${escHtml(title)}$2`, 'Open Graph title'],
    [/(og:description"\s+content=")[^"]*(")/i, `$1${escHtml(desc)}$2`, 'Open Graph description']
  ]

  for (const [pattern, replacement, label] of replacements) {
    if (!pattern.test(html)) throw new Error(`Could not find ${label} in dist/index.html`)
    html = html.replace(pattern, replacement)
  }

  html = updateJsonLd(html, url)
  html = html.replace('<h1 id="h1"></h1>', `<h1 id="h1">${escHtml(view[1])}</h1>`)
  html = html.replace('<h2 id="ph"></h2>', `<h2 id="ph">${escHtml(view[1])}</h2>`)
  html = html.replace('<div id="pt"></div>', `<div id="pt"><p>${escHtml(desc)}</p></div>`)

  return html
}

for (const [key, view] of Object.entries(V)) {
  const html = page(key, view)

  if (!key) {
    fs.writeFileSync('dist/index.html', html)
    continue
  }

  fs.mkdirSync(`dist/${key}`, { recursive: true })
  fs.writeFileSync(`dist/${key}/index.html`, html)
}

const sitemapUrls = Object.keys(V).map(key => new URL(key ? `${key}/` : '/', `${SITE}/`).href)
if (new Set(sitemapUrls).size !== sitemapUrls.length) {
  throw new Error('Duplicate URLs found while generating sitemap.xml')
}

const urlEntries = sitemapUrls
  .map(url => `  <url>\n    <loc>${escXml(url)}</loc>\n  </url>`)
  .join('\n')

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`

fs.writeFileSync('dist/sitemap.xml', sitemap)
fs.writeFileSync(
  'dist/robots.txt',
  `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`
)

console.log(`SEO pages generated: ${Object.keys(V).length}`)
console.log(`Sitemap URLs generated: ${sitemapUrls.length}`)
