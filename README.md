# PIXORA – image converter, compressor & resizer
Plain JavaScript + Vite (no framework). Image work runs in the browser; HEIC support (heic2any) is lazy-loaded only when needed.
## Run locally (Node 18+)
    npm install
    npm run dev        # http://localhost:5173
    npm run build      # outputs dist/ (+ per-route HTML, sitemap.xml, robots.txt)
    npm run preview
## Deploy to Cloudflare Pages
1. Push this folder to GitHub (node_modules and dist are git-ignored).
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git.
3. Framework preset: None. Build command: `npm run build`. Build output directory: `dist`.
4. Environment variables: `SITE_URL=https://yourdomain.com` (no trailing slash) and `NODE_VERSION=20`.
5. Deploy. Pages serves `/heic-to-jpg` from `dist/heic-to-jpg/index.html` automatically.
## Custom domain
Pages project → Custom domains → Set up a domain → follow the DNS steps. HTTPS is automatic. Then set `SITE_URL` to that domain and redeploy so canonical URLs and the sitemap are correct. Submit `/sitemap.xml` in Google Search Console.
## AdSense
1. Once approved, paste Google's script tag in `index.html` where marked.
2. Replace each `AD SLOT` comment (below header, below tool, in content) with your ad unit `<ins class="adsbygoogle">…</ins>` and call `(adsbygoogle=window.adsbygoogle||[]).push({})`.
3. Add `public/ads.txt` with your publisher line. Keep ads away from the Download buttons.
## Edit content
SEO pages and their texts: `src/views.js`. UI translations (EN/ES/PT): `L` object in `src/main.js`. Replace `YOUR-DOMAIN.com` in `index.html` if you don't use SITE_URL. Write real privacy/terms before launch.
