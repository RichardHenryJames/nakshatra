# Nakshatra: project handoff

Read this first in a new session, then keep it current. It records what the owner asked for, what exists, the
decisions taken and what is still open. Last updated: 24 December 2026 (version 1.1.1).

## Goal (the owner's words, tidied)

- A top-notch Vedic astrology app, better than existing ones (Reva and others), with the best features of each.
- Ship it as an Android AAB, a website (great on mobile) and a Windows desktop app, production-ready, no bugs, not laggy.
- Ultra-premium deep-black "space" design: cinematic opening (stars → Saturn → Earth → app), 4K visuals on desktop and
  equally sharp on phones, fluid motion, respect reduced motion, consistent on every screen.
- Free, private, with mass reach: search-friendly (SEO, sitemap), shareable and viral. The owner will buy a domain and
  send it so it can be plugged in.
- Hosted on Azure at minimum (ideally zero) cost; code in GitHub; Android notifications properly covered.
- Updates should reach users automatically (no "Update" button).

## Status

| Item | State |
|---|---|
| Website | Live: https://ambitious-cliff-0e60a1f00.3.azurestaticapps.net |
| Code | https://github.com/RichardHenryJames/nakshatra (public) |
| Android | `release/Nakshatra-1.1.1.aab` and `.apk`, signed with the upload key in `keystore/` (not in git). APK smoke-tested on an Android 16 emulator: first screen in Hindi (1.1.0 also: onboarding, 60 reminders, card sharing, data kept after restart) |
| Desktop | `release/Nakshatra-Setup-1.1.1.exe` (unsigned; no auto-update), launch-tested |
| Play Store | Not uploaded yet; `store/screenshots` still show the design before the redesign |
| Domain | Not bought; on hold (see below) |
| Push alerts | Code ready; needs the owner's Firebase file (see below) |

Tests: 108 unit tests (`npm test`) and 51 Playwright phone/desktop/layout/contrast/sharpness/backup/Electron tests
(`npm run test:e2e`) passed on 24 December 2026.

## What is built

- Kundli (Lahiri, North/South, D9, dasha, yogas, Manglik, Kaal Sarp, Sade Sati, name letter), daily guidance with reasons,
  Ask (on-device jyotish engine, EN/Hindi/Hinglish; optional cloud AI proxy, never run with a real model), 36-guna matching
  with **invite links**, panchang, muhurat, live sky map, tarot, numerology, share cards, EN/HI, dark/light.
- Optional end-to-end encrypted cloud backup (recovery code; Azure Functions + Blob Storage).
- Android daily reminder (score + Rahu Kaal, 60 days ahead, survives reboot, tap opens Today), one-time prompt on Today,
  warning when Android blocks notifications.
- Cinematic opening: WebGL shaders when a GPU exists, otherwise a CSS-transform flight of pre-rendered art.
- 10 public search pages × English/Hindi with live tools, `sitemap.xml`, `robots.txt`, Open Graph image, JSON-LD.

## Decisions and why

- **Free, no ads, no sign-up, on-device calculation**: trust is the differentiator against paid-consultation apps.
- **Azure Static Web Apps Free + Standard_LRS storage**, with a small cost-alert budget: effectively free.
- **Website updates apply automatically** only when nothing can be lost: untouched page, screen change, or tab hidden
  with nothing typed (`src/platform/updates.ts`). Android updates come through Google Play.
- **Search pages are static HTML** (hash routes cannot be indexed); excluded from the service worker.
- **Package id** `app.nakshatra.jyotish` cannot change after the first Play upload.

## How Hindi is written (owner rejected translated-sounding Hindi, December 2026)

- Write it natively, the way Hindi astrology sites and apps do (Navbharat Times, Aaj Tak, AstroSage, Drik Panchang),
  never word for word from English. Everyday words: सेव, शेयर, टैप, प्राइवेसी पॉलिसी, रजिस्ट्रेशन.
- Astrology terms: राहुकाल, साढ़ेसाती, ढैय्या, नवमांश, गोचर, फलादेश, परिहार; numerology uses मूलांक (birth date),
  भाग्यांक (full date) and नामांक, shown as 1–9.
- Times say सुबह/दोपहर/शाम/रात (`formatTime`, `formatClock`), not am/pm; months are spelled out; sentences end with "।".
- Never letter-space Devanagari: it tears letters apart (a CSS rule in `app.css` enforces this; canvas text too).
- The built-in astrologer speaks in the feminine ("बताऊँगी"). Every suggested question must be understood by
  `src/oracle/intent.ts` (a unit test checks this).
- After changing Hindi, look at the screens: tests check layout, not how it reads.

## Search intent (researched December 2026)

Daily: panchang, rahu kaal, rashifal. Evergreen: free kundli, gun milan, Manglik, Sade Sati, baby names by nakshatra.
Timing questions ("job kab lagegi", "shaadi kab hogi") draw heavily; the Ask screen answers them. Seasonal now:
rashifal 2027 and vivah muhurat 2027. Hindi/Hinglish phrasing does well. Pages live in `src/seo/`.

## Name, domain and app-first launch

- The owner is leaning to **app only** (Google Play), no website push. The Azure site must stay up anyway: the backup API
  runs on it, Play needs its privacy-policy URL, and invite links and share cards point to it. It costs nothing to keep.
- The app stays "Nakshatra" until the owner picks a new name (they chose "Shubh Sitare", then put the rename on hold on
  24 December). "Nakshatra: Kundli & Rashifal" nearly copies an existing app, so change the name before upload.
- Research on 24 December 2026 (Play India search and autocomplete, Google Trends India 12 months, RDAP). Interest on
  one scale: rashifal 70, panchang 65, kundli 43, bhavishya 28, jyotish 14, mahadasha 7.5, kundli milan 2.5,
  **grah dasha 0.1**. Winnable searches for a new app: "kundli milan app" and "rashifal 2027" (small apps rank there).
- Top 5 offered (title ≤ 30 characters; Hindi listing can have its own Devanagari title):
  1. "Kundli Bhavishya: Rashifal" (recommended): three big terms, no namesake, kundlibhavishya.com/.in free.
  2. "Rashifal 2027 Kundli Panchang": most search coverage, no brand, needs a yearly update.
  3. "Kundli Bole: Aaj Ka Rashifal": catchy, no namesake, kundlibole.in free.
  4. "Kundli Dekho: Aaj Ka Rashifal": matches "kundli dekhne wala app"; a mykundlidekho.com site exists.
  5. "Grah Dasha: Kundli & Rashifal" (owner's idea): no exact namesake, but almost never searched, often said of bad
     times, and close to the "GrahaDisha" app.
- Rejected: Aapke Sitare (an "AapkeSitare" astrology app exists), Kundli Saathi (100K+ app), Kundli Darpan, Grah
  Nakshatra, Janmatara, Shubhtara, Grahchaal, Nakshu, Nakshatra Sky. Check the Indian trademark register before using
  any name.
- No domain for now. **To connect one later:** add a CNAME `www` → `ambitious-cliff-0e60a1f00.3.azurestaticapps.net`, run
  `./infra/deploy.ps1 -Domain www.<domain>`, forward the bare domain to `www`, then add a Search Console **Domain**
  property (DNS TXT) and submit `/sitemap.xml`. Canonicals, sitemap and share links switch automatically.

## Push alerts (Firebase, free)

1. In the Firebase console create a project and add an Android app `app.nakshatra.jyotish`.
2. Put its `google-services.json` in `android/app/`, rebuild. Settings then shows "Festivals and updates".
3. Send from Firebase console → Messaging (target the app). Optional data field `route` (e.g. `panchang`).
4. Update the Play Data safety form (device identifiers) before publishing that build.

## Map

| Path | Contents |
|---|---|
| `src/astro` | Astronomy and astrology calculations |
| `src/oracle`, `src/content`, `src/i18n` | Chat engine and English/Hindi text |
| `src/screens`, `src/components`, `src/styles/app.css` | UI and design system |
| `src/intro` | Opening animation |
| `src/platform` | Native bridges, notifications, updates, invites, sharing |
| `src/seo` | Public search pages (content, renderer, build-time tables, widgets) |
| `vite.config.ts` | Page generation, CSP, pre-paint theme script, service worker |
| `android/`, `electron/`, `api/`, `server/`, `infra/` | Android, desktop, backup API, AI proxy, Azure |
| `store/` | Play listing, Console answers, graphics |

## Commands

```powershell
npm install
npm run dev                       # http://localhost:5173
npm run typecheck; npm run lint; npm test
npm run build; npm run test:e2e   # e2e uses the built app
./infra/deploy.ps1                # website + backup API (az login first)
# Apps with cloud backup and share links:
$env:VITE_SITE_URL='https://ambitious-cliff-0e60a1f00.3.azurestaticapps.net'
$env:VITE_SYNC_ENDPOINT="$env:VITE_SITE_URL/api"
npm run android:aab; npm run desktop:dist
node scripts/gradle.mjs assembleRelease   # signed APK
```

Azure resources are in resource group `rg-nakshatra` (Static Web App, storage account, budget). `npm run assets`
regenerates icons, store graphics and the share image; `python scripts/upscale-art.py` needs Real-ESRGAN weights.

## Gotchas learned the hard way

- A machine with Windows animations off reports "reduced motion", and one without a GPU cannot run the WebGL flight; the
  opening then plays only when chosen in Settings, using `LiteFlight`.
- The stylesheet's default tokens are light; `index.html` starts `data-theme="dark"` and a CSP-hashed script switches to
  light before first paint. A test records every painted frame on refresh.
- `.link-btn` sets `align-self: flex-start`; centre it explicitly in flex columns.
- Azure's `trailingSlash` rewrites `.html` URLs, which the service worker then answers with the app: keep it unset.
- Only one `vite preview` can run per project (pass `--bypass-lock`).
- Capacitor push `register()` crashes without `google-services.json`; it is gated by the `__PUSH__` build flag.
- Android release builds are R8-shrunk: smoke-test the release APK after adding plugins. Its WebView is not debuggable,
  so drive it with `adb shell uiautomator dump` and `input tap`; set the emulator's animation scales to 0, because the
  software-GPU emulator on this PC otherwise hangs.

## Open items

- Contact email in `public/privacy.html`, then use that URL as the Play privacy policy.
- Decide the name before the first Play upload; new personal Play accounts need a 12-tester, 14-day closed test.
- Regenerate Play screenshots (`scripts/screenshots.mjs` predates the redesign).
- Feature gap seen in competitors: festival and vrat calendar (Ekadashi, Purnima, Amavasya), a likely search need.
- Back up `keystore/` and `keystore.properties` outside this computer.
- Review Hindi and interpretation text with a native speaker and a practising jyotishi (Hindi rewritten 24 December).
- Test on a physical phone; sign the Windows installer; iOS not built.
