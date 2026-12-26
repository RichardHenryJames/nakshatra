/** Static HTML for the public pages, the sitemap and robots.txt, emitted by the Vite build. */
import { CHROME, CONTENT } from './content';
import { escapeHtml } from './html';
import { PLAY_BADGE, PLAY_TRADEMARK, SEO_PAGES, pagePath, playUrl, type PageLang, type Slug } from './links';
import { renderBlock } from './prerender';

export interface SiteOptions {
  /** Public origin without a trailing slash, e.g. https://example.in */
  site: string;
  script: string;
  font?: string;
  now: number;
}

const LANGS: PageLang[] = ['en', 'hi'];
const HREFLANG: Record<PageLang, string> = { en: 'en-IN', hi: 'hi-IN' };

const alternates = (slug: Slug, site: string) => [
  ...LANGS.map((l) => `<link rel="alternate" hreflang="${HREFLANG[l]}" href="${site}/${pagePath(slug, l)}">`),
  `<link rel="alternate" hreflang="x-default" href="${site}/${pagePath(slug, 'en')}">`,
].join('\n');

const jsonLd = (data: unknown) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

const STYLE = `*{box-sizing:border-box}
html{background:#020207;color:#e9ebf7;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;line-height:1.6;-webkit-text-size-adjust:100%}
body{margin:0;background:radial-gradient(1100px 520px at 75% -8%,rgb(90 72 220/22%),transparent 65%) no-repeat}
a{color:#bcb4ff}
h1,h2,h3,.brand{font-family:'Nakshatra Display',system-ui,sans-serif;line-height:1.25}
header,main,footer{max-width:780px;margin:0 auto;padding-left:20px;padding-right:20px}
header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:14px;padding-bottom:14px}
.brand{display:flex;align-items:center;gap:10px;color:#fff;font-weight:600;font-size:1.1rem;text-decoration:none}
.tools{display:flex;gap:14px;align-items:center;font-weight:600}
.tools a{display:inline-flex;align-items:center;min-height:44px;text-decoration:none}
h1{font-size:clamp(1.9rem,5.4vw,3rem);font-weight:500;letter-spacing:-.02em;margin:26px 0 12px}
:lang(hi) h1{letter-spacing:0;line-height:1.4}
h2{font-size:1.3rem;margin:34px 0 10px}
h3{font-size:1.05rem;margin:18px 0 6px}
.lead{color:#bfc3de;font-size:1.12rem;margin:0}
.btn{display:inline-flex;align-items:center;min-height:48px;padding:0 26px;border-radius:999px;background:linear-gradient(100deg,#6b45f5,#2f63d9);color:#fff;font-weight:650;text-decoration:none}
.actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:18px 0 6px}
.play-badge{display:inline-flex;border-radius:10px}
.play-badge img{display:block}
@supports (-webkit-touch-callout:none){.play-badge,.play-mark{display:none}}
.panel,.widget{border:1px solid rgb(150 158 255/20%);border-radius:20px;background:rgb(16 18 34/72%);padding:6px 18px 16px;margin:22px 0;overflow-x:auto}
.widget{min-height:220px;padding-top:16px}
.widget[data-widget=sadesati]{min-height:96px}
.panel h2{margin-top:14px}
table{width:100%;border-collapse:collapse;font-size:.95rem}
th,td{padding:8px 6px;border-bottom:1px solid rgb(150 158 255/15%);text-align:left;vertical-align:top}
th{color:#bfc3de;font-weight:600}
ul{padding-left:20px}
.index{line-height:2.2}
select,input,button{font:inherit;color:#e9ebf7;background:#0e1020;border:1px solid rgb(150 158 255/45%);border-radius:12px;padding:8px 12px;min-height:44px;max-width:100%}
button{cursor:pointer;background:linear-gradient(100deg,#6b45f5,#2f63d9);border:0;font-weight:650;padding:0 22px}
label{display:inline-flex;flex-direction:column;gap:4px;margin:0 12px 10px 0;font-size:.9rem;color:#bfc3de}
.big{font-family:'Nakshatra Display',system-ui,sans-serif;font-size:1.7rem;margin:4px 0}
.cards{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}
.card{border:1px solid rgb(150 158 255/18%);border-radius:16px;padding:14px;background:#0b0d1c}
.card h3{margin:0}
.card p{margin:6px 0}
.muted{color:#a3a8c6;font-size:.9rem}
.good{color:#7ee2a8}.mid{color:#ffd58a}.low{color:#ff9aa8}
details{border-bottom:1px solid rgb(150 158 255/16%);padding:10px 0}
summary{cursor:pointer;font-weight:600;min-height:32px}
footer{margin-top:48px;padding-top:22px;padding-bottom:44px;border-top:1px solid rgb(150 158 255/18%);color:#a3a8c6;font-size:.92rem}
footer ul{display:flex;flex-wrap:wrap;gap:4px 20px;list-style:none;padding:0}
footer li a{display:inline-flex;min-height:36px;align-items:center}`;

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; " +
  "font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'";

export function renderPage(slug: Slug, lang: PageLang, { site, script, font, now }: SiteOptions): string {
  const page = CONTENT[slug];
  const text = page[lang];
  const chrome = CHROME[lang];
  const url = `${site}/${pagePath(slug, lang)}`;
  const other: PageLang = lang === 'en' ? 'hi' : 'en';
  const start = `/?start#/${page.route}`;
  const e = escapeHtml;
  const brand = lang === 'hi' ? 'नक्षत्र' : 'Nakshatra';

  const sections = text.sections.map((s) => `<h2>${e(s.h)}</h2>${s.p ? `<p>${e(s.p)}</p>` : ''}${
    s.list ? `<ul>${s.list.map((item) => `<li>${e(item)}</li>`).join('')}</ul>` : ''}`).join('');
  const faq = text.faq.map(([q, a]) => `<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('');
  const links = SEO_PAGES.filter((p) => p.slug !== slug)
    .map((p) => `<li><a href="/${pagePath(p.slug, lang)}">${e(p.label[lang])}</a></li>`).join('');
  const badge = PLAY_BADGE[lang];
  const actions = `<div class="actions"><a class="btn" href="${start}">${e(text.cta)} →</a>
<a class="play-badge" href="${e(playUrl(lang))}"><img src="/${badge.file}" alt="${e(badge.alt)}" width="${badge.width}" height="${badge.height}"></a></div>`;

  return `<!doctype html>
<html lang="${lang === 'hi' ? 'hi' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<title>${e(text.title)}</title>
<meta name="description" content="${e(text.description)}">
<link rel="canonical" href="${url}">
${alternates(slug, site)}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Nakshatra">
<meta property="og:title" content="${e(text.title)}">
<meta property="og:description" content="${e(text.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${lang === 'hi' ? 'hi_IN' : 'en_IN'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#020207">
<link rel="icon" href="/icons/logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
${jsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': url, url, name: text.title, description: text.description, inLanguage: HREFLANG[lang] },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: brand, item: `${site}/` },
          { '@type': 'ListItem', position: 2, name: text.h1, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: text.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  })}
<style>${font ? `@font-face{font-family:'Nakshatra Display';src:url(/${font}) format('woff2');font-weight:300 700;font-display:swap}\n` : ''}${STYLE}</style>
</head>
<body>
<header>
<a class="brand" href="/"><img src="/icons/logo.svg" alt="" width="32" height="32">${brand}</a>
<div class="tools"><a href="/${pagePath(slug, other)}" lang="${other}" hreflang="${HREFLANG[other]}">${e(chrome.other)}</a><a href="/?start#/">${e(chrome.open)}</a></div>
</header>
<main>
<h1>${e(text.h1)}</h1>
<p class="lead">${e(text.lead)}</p>
${actions}
${page.widget ? `<div class="widget" data-widget="${page.widget}" aria-live="polite"><p class="muted">${e(chrome.loading)}</p></div>` : ''}
${page.block ? renderBlock(page.block, lang, now) : ''}
${sections}
<h2>${e(chrome.questions)}</h2>
${faq}
${actions}
</main>
<footer>
<p>${e(chrome.more)}</p>
<ul>${links}</ul>
<p>${e(chrome.note)} <a href="/privacy.html">${e(chrome.privacy)}</a></p>
<p class="play-mark">${e(PLAY_TRADEMARK[lang])}</p>
</footer>
${page.widget ? `<script type="module" src="/${script}"></script>` : ''}
</body>
</html>
`;
}

export function renderSitemap(site: string, now: number): string {
  const lastmod = new Date(now).toISOString().slice(0, 10);
  const entry = (loc: string, extra: string, daily: boolean) =>
    `<url><loc>${loc}</loc><lastmod>${lastmod}</lastmod><changefreq>${daily ? 'daily' : 'monthly'}</changefreq>${extra}</url>`;
  const links = (slug: Slug) => [...LANGS.map((l) => [HREFLANG[l], pagePath(slug, l)]), ['x-default', pagePath(slug, 'en')]]
    .map(([hreflang, path]) => `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${site}/${path}"/>`).join('');
  const urls = [
    entry(`${site}/`, '', true),
    ...SEO_PAGES.flatMap(({ slug }) => LANGS.map((lang) =>
      entry(`${site}/${pagePath(slug, lang)}`, links(slug), !!CONTENT[slug].widget))),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

export const renderRobots = (site: string) => `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`;
