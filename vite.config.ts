/// <reference types="vitest/config" />
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, runnerImport, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

/** Where the public website lives until a domain is connected (infra/deploy.ps1 passes the domain). */
const DEFAULT_SITE_URL = 'https://yellow-tree-02f89cc0f.6.azurestaticapps.net';

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));
// The page generator is app source, so it is loaded the way Vite loads source rather than as config.
const load = async <T,>(path: string) => (await runnerImport<T>(fromRoot(path))).module;
type Links = typeof import('./src/seo/links');

/** Search pages, sitemap, robots.txt and the home page's search and social tags. */
function searchPages(links: Links, site: string, verification: string | undefined): Plugin {
  const { SEO_PAGES, pagePath, playUrl } = links;
  let widgets = '';
  return {
    name: 'nakshatra-seo',
    apply: 'build',
    buildStart() {
      widgets = this.emitFile({ type: 'chunk', id: fromRoot('./src/seo/widgets.ts'), name: 'seo' });
    },
    async generateBundle(_, bundle) {
      const { renderPage, renderRobots, renderSitemap } = await load<typeof import('./src/seo/render')>('./src/seo/render.ts');
      const script = this.getFileName(widgets);
      const font = Object.keys(bundle).find((f) => /space-grotesk-latin-wght-normal[^/]*\.woff2$/.test(f));
      const now = Date.now();
      for (const { slug } of SEO_PAGES) {
        for (const lang of ['en', 'hi'] as const) {
          const source = renderPage(slug, lang, { site, script, font, now });
          this.emitFile({ type: 'asset', fileName: `${pagePath(slug, lang)}index.html`, source });
        }
      }
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: renderSitemap(site, now) });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: renderRobots(site) });
    },
    transformIndexHtml() {
      const title = 'Nakshatra: Free Kundli, Rashifal, Panchang & Matching';
      const description = 'Free Vedic kundli, today’s rashifal and panchang, 36-gun kundli matching and muhurats. No sign-up, no ads, private.';
      const meta = (attrs: Record<string, string>) => ({ tag: 'meta', attrs, injectTo: 'head' as const });
      const links = SEO_PAGES.flatMap(({ slug, label }) => (['en', 'hi'] as const)
        .map((lang) => `<li><a href="/${pagePath(slug, lang)}">${label[lang]}</a></li>`)).join('');
      return [
        { tag: 'link', attrs: { rel: 'canonical', href: `${site}/` }, injectTo: 'head' as const },
        meta({ property: 'og:type', content: 'website' }),
        meta({ property: 'og:site_name', content: 'Nakshatra' }),
        meta({ property: 'og:title', content: title }),
        meta({ property: 'og:description', content: description }),
        meta({ property: 'og:url', content: `${site}/` }),
        meta({ property: 'og:image', content: `${site}/og.jpg` }),
        meta({ property: 'og:image:width', content: '1200' }),
        meta({ property: 'og:image:height', content: '630' }),
        meta({ name: 'twitter:card', content: 'summary_large_image' }),
        ...(verification ? [meta({ name: 'google-site-verification', content: verification })] : []),
        {
          tag: 'script', attrs: { type: 'application/ld+json' }, injectTo: 'head' as const,
          children: JSON.stringify({
            '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Nakshatra', url: `${site}/`, description,
            applicationCategory: 'LifestyleApplication', operatingSystem: 'Web, Android', installUrl: playUrl('en'),
            inLanguage: ['en-IN', 'hi-IN'], offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
          }),
        },
        { tag: 'noscript', children: `<h1>${title}</h1><p>${description}</p><ul>${links}</ul>`, injectTo: 'body' as const },
      ];
    },
  };
}

// index.html starts dark; this switches to light before the first paint when that was chosen, so a reload
// never flashes the wrong colours. The app keeps the key up to date.
const THEME_SCRIPT = "try{var t=localStorage.getItem('nakshatra.theme');if(t==='light'||(t==='system'&&!matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.dataset.theme='light'}catch(e){}";

// Production-only CSP; the dev server needs inline scripts for hot reload.
function contentSecurityPolicy(endpoints: (string | undefined)[]): Plugin {
  // The only network destinations besides the app itself: the configured AI proxy and backup API.
  const remote = [...new Set(endpoints.filter((e) => e?.startsWith('http')).map((e) => new URL(e!).origin))];
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'sha256-${createHash('sha256').update(THEME_SCRIPT).digest('base64')}'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src ${["'self'", ...remote].join(' ')}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  return {
    name: 'nakshatra-csp',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: policy }, injectTo: 'head-prepend' },
      { tag: 'script', children: THEME_SCRIPT, injectTo: 'head-prepend' },
    ],
  };
}

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const site = (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
  const links = await load<Links>('./src/seo/links.ts');
  // Pages written for search engines must not be replaced by the app shell or downloaded in advance.
  const searchPaths = [...links.SEO_PAGES.map((p) => p.slug), 'hi'];
  return {
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __SITE_URL__: JSON.stringify(site),
    // Push alerts need the Firebase file; see android/README.md.
    __PUSH__: JSON.stringify(existsSync(fromRoot('./android/app/google-services.json'))),
  },
  plugins: [
    react(),
    contentSecurityPolicy([env.VITE_AI_ENDPOINT, env.VITE_SYNC_ENDPOINT]),
    searchPages(links, site, env.VITE_GOOGLE_VERIFICATION),
    VitePWA({
      // A new version takes over once the app is closed, never reloading while someone is typing.
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        name: 'Nakshatra: Kundli & Jyotish',
        short_name: 'Nakshatra',
        description: 'Your Vedic kundli, daily guidance, guna milan and panchang, computed privately on your device.',
        lang: 'en',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#020207',
        background_color: '#020207',
        categories: ['lifestyle', 'entertainment'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache the art the screens show and the quick 2K Earth; 4K and 8K maps are cached when first used.
        globPatterns: ['**/*.{js,css,html,svg,png,json,woff2,avif}', 'visuals/earth/2k/*.webp', 'visuals/planets/*.webp'],
        globIgnores: ['**/staticwebapp.config.json', ...searchPaths.map((path) => `${path}/**`)],
        maximumFileSizeToCacheInBytes: 6_000_000,
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [
          /privacy(\.html)?$/, /^\/api\//, /(sitemap\.xml|robots\.txt)$/, new RegExp(`/(${searchPaths.join('|')})(/|$)`),
        ],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        runtimeCaching: [{
          urlPattern: ({ url }) => url.pathname.includes('/visuals/'),
          handler: 'CacheFirst',
          options: { cacheName: 'visuals', expiration: { maxEntries: 80 } },
        }],
      },
      includeManifestIcons: false,
    }),
  ],
  build: {
    target: 'es2022',
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
            { name: 'astronomy', test: /node_modules[\\/]astronomy-engine[\\/]/ },
          ],
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.ts'],
  },
  };
});
