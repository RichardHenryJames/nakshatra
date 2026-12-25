# Nakshatra: project handoff

Read this first in a new session, then keep it current. It records what the owner asked for, what exists, the
decisions taken and what is still open. Last updated: 25 December 2026 (version 1.2.4).

## Goal (the owner's words, tidied)

- A top-notch Vedic astrology app, better than existing ones (Reva and others), with the best features of each.
- Ship it as an Android AAB/APK and a website (great on mobile), production-ready, no bugs, not laggy. The owner
  dropped the Windows desktop app on 25 December 2026.
- Ultra-premium deep-black "space" design: cinematic opening (stars → Saturn → Earth → app), 4K visuals on desktop and
  equally sharp on phones, fluid motion, respect reduced motion, consistent on every screen.
- Free, private, with mass reach: search-friendly (SEO, sitemap), shareable and viral. The owner will buy a domain and
  send it so it can be plugged in.
- Hosted on Azure at minimum (ideally zero) cost; code in GitHub; Android notifications properly covered.
- Updates should reach users automatically (no "Update" button).
- Feel fast and fluid everywhere (computers without a graphics card too) without weakening the animations on phones
  and GPU computers.
- Ask should answer well using free AI (their own new keys, never another project's), know the person's birth details,
  collect them in the chat from a new visitor, and answer only astrology (refuse things like "code for a prime number").
- AI answers must feel immersive: no consent card or "Use AI" button (25 December 2026).
- Always hand over release files (AAB, store images, listing text) in a folder in Downloads (25 December 2026).
  `npm run android:aab` does this (`scripts/play-kit.mjs` → `Downloads\Nakshatra Play Store`).

## Status

| Item | State |
|---|---|
| Website | Live (1.2.4): https://yellow-tree-02f89cc0f.6.azurestaticapps.net |
| Code | https://github.com/RichardHenryJames/nakshatra (public) |
| Android | `release/Nakshatra-1.2.4.aab` and `.apk`, signed with the upload key in `keystore/` (not in git). Last APK smoke test on an Android 16 emulator, 1.2.3 (1.2.4 only changes reading text): welcome → rashifal → Back, and the birth form (1.2.0: first-visit chat to an AI answer, kundli PDF share, festival calendar; 1.1.0: 60 reminders, card sharing, data kept after restart) |
| AI answers | Live: Groq (about 1–3 s), then Cloudflare |
| Play Store | Not uploaded yet. Ready in `Downloads\Nakshatra Play Store`: AAB, icon, feature graphic, phone and tablet screenshots (English/Hindi), listing text and every Console answer |
| Domain | Not bought; on hold (see below) |
| Push alerts | Code ready; needs the owner's Firebase file (see below) |

Tests: 192 unit tests (`npm test`) and 66 Playwright phone/desktop-browser/layout/contrast/sharpness/backup/Ask tests
(`npm run test:e2e`) passed on 25 December 2026.

## What is built

- Kundli (Lahiri, North/South, D9, dasha, yogas, Manglik, Kaal Sarp, Sade Sati, name letter) with **PDF download**, daily
  guidance with reasons, **aaj/kal ka rashifal for all 12 rashis** (`/rashifal`; in the app it opens from the welcome
  screen without birth details; share card), Ask (see below), 36-guna matching with **invite links**, panchang,
  **festival and vrat calendar**
  (Ekadashi, Purnima, Amavasya, Pradosh, Chaturthi and festivals; checked against Drik Panchang 2026/2027), muhurat, live
  sky map with **date and time search** (1900–2100), tarot, numerology, share cards, EN/HI, dark/light.
- Optional end-to-end encrypted cloud backup (recovery code; Azure Functions + Blob Storage).
- Android daily reminder (score + Rahu Kaal + the day's fast, 60 days ahead, survives reboot, tap opens Today), one-time
  prompt on Today, warning when Android blocks notifications.
- Cinematic opening: WebGL shaders when a GPU exists, otherwise a CSS-transform flight of pre-rendered art. Without a GPU
  the app also uses a lighter background (no blur, no endless spins). Settings → Animations: Device / On / Off.
- 11 public search pages × English/Hindi with live tools, `sitemap.xml`, `robots.txt`, Open Graph image, JSON-LD.

## Daily content (no uploads needed)

- The rashifal, daily score, panchang and festival dates are calculated on the phone for whatever date it is, offline.
  Screens move to the new day by themselves (`useNow`), and reminders are scheduled 60 days ahead.
- The Moon stays two to three days in a sign, so each house has three wordings that take turns daily
  (`moonReading` in `src/oracle/factors.ts`; a unit test checks no two days in a row read the same).
- Yearly jobs: the website's search pages are for 2027 (`YEAR` in `src/seo/prerender.ts` and the `*-2027` pages), so
  move them on in autumn 2027; Google Play also asks for a newer target Android version about once a year.

## Ask and AI answers

- On-device jyotish engine (EN/Hindi/Hinglish), always available and offline.
- **AI answers are on by default** (owner's choice: no consent button). A line at the top of the chat says what is sent,
  Settings turns it off (`cloudAi`; `aiChoice` marks a real choice, so older "off" defaults become on). Google's User Data
  policy covers third-party AI: if Play review asks for explicit consent, add one tap-to-accept step.
- `api/` calls free models: Groq (`gpt-oss-120b`, `qwen3.8-27b`, `gpt-oss-20b`; **Qwen first for Hindi**, which it
  writes better), then Cloudflare Workers AI (`gpt-oss-120b` at default reasoning, then `qwen3.8-27b` with thinking off).
  Gemini's free tier was rejected (it trains on the data and bans personal data); Cerebras needs a card.
- The server builds the prompt from validated chart values: birth date/time/place, age, chart, dasha, transits, topic —
  **never the name** (greetings and the "your nature" title are also left out of chat history). Hindi questions get Hindi
  names and dates; Hinglish is detected so it is answered in Roman letters. Mantras come from a fixed list; the remedy is
  one of a fixed few (models invented others).
- Guardrails: crisis and death questions and off-topic requests (code, homework, news) never reach the model or are
  refused; code in a reply is discarded. 10/minute and 200/day per IP, 25/day per install, 1,000/day total. Reported
  answers are kept 180 days in the `reports` container. Without keys or a connection, the on-device answer shows quietly.
- **First visit without a profile**: "Ask a question" opens a chat that collects name, birth date, time and place
  (parses EN/Hindi/Hinglish, `src/oracle/details.ts`), then answers the question.
- **Keys** (in the Static Web App settings only): Cloudflare and Groq added on 25 December 2026. Groq free: 100
  requests/day and 8K tokens/min per model (about 300 answers a day); Cloudflare about 140 a day (10,000 neurons). Both
  keys were pasted in chat, so the owner should roll them; then `./infra/set-ai-keys.ps1`. Never put keys in git or in the
  app (anyone can unzip an APK).
- There is **no database**: profiles and chats stay on the device.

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

- **Name (owner decided, 25 December 2026): "Nakshatra: Aaj Ka Rashifal"**, Hindi "नक्षत्र कुंडली: आज का राशिफल", package
  `app.nakshatra.jyotish` (fixed at the first upload). The app has an in-app 12-rashi rashifal screen so the title is true.
- The owner is leaning to **app only** (Google Play), no website push. The Azure site must stay up anyway: the backup API
  runs on it, Play needs its privacy-policy URL, and invite links and share cards point to it. It costs nothing to keep.
- Known risks, accepted: a crowded name ("Nakshatra: Kundli, Rashifal", Nakshatra Vani and Nakshatra.ai on Play), Google
  "nakshatra" searches are mostly malls and hotels, and others hold NAKSHATRA trademarks in several classes including 42.
  If a fallback is ever needed: "Bolti Kundli: Aaj Ka Rashifal" (boltikundli.in/.com were free).
- Data (Google Trends India, 12 months): rashifal 70, kundli 43, aaj ka rashifal 18, kundli milan 2.4, meri kundli 1.3,
  kundli bhavishya ~0. Play autocomplete also shows "kundli app free chat", "kundli gpt", "bhavishya dekhne wala app".
- Start the Play closed test early: new personal accounts need 12 testers for 14 days, and rashifal 2027 peaks now.
- No domain for now. **To connect one later:** add a CNAME `www` → `yellow-tree-02f89cc0f.6.azurestaticapps.net`, run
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
| `android/`, `api/`, `infra/` | Android, backup and AI API, Azure |
| `store/` | Play listing, Console answers, graphics |

## Commands

```powershell
npm install
npm run dev                       # http://localhost:5173
npm run typecheck; npm run lint; npm test
npm run build; npm run test:e2e   # e2e uses the built app
./infra/deploy.ps1                # website + API (az login first)
./infra/set-ai-keys.ps1           # once: free AI keys for Ask
# The Android app with cloud backup, AI answers and share links:
$env:VITE_SITE_URL='https://yellow-tree-02f89cc0f.6.azurestaticapps.net'
$env:VITE_SYNC_ENDPOINT="$env:VITE_SITE_URL/api"
$env:VITE_AI_ENDPOINT="$env:VITE_SITE_URL/api"
npm run android:aab               # also fills Downloads\Nakshatra Play Store
node scripts/gradle.mjs assembleRelease   # signed APK
```

Azure resources are in resource group `rg-nakshatra`: Static Web App `nakshatra-eastus2` (East US 2), storage account and
budget (East Asia). `npm run assets` regenerates icons, store graphics and the share image; `python scripts/upscale-art.py`
needs Real-ESRGAN weights.

## Gotchas learned the hard way

- Play refuses a feature graphic with an alpha channel, and sharp flattens before it composites, so `make-assets.mjs`
  flattens in a second pass. Screenshots must be opaque too (Playwright's are).
- A machine with Windows animations off reports "reduced motion", and one without a GPU cannot run the WebGL flight; the
  opening then plays only when chosen in Settings, using `LiteFlight`.
- The stylesheet's default tokens are light; `index.html` starts `data-theme="dark"` and a CSP-hashed script switches to
  light before first paint. A test records every painted frame on refresh.
- `.link-btn` sets `align-self: flex-start`; centre it explicitly in flex columns.
- Azure's `trailingSlash` rewrites `.html` URLs, which the service worker then answers with the app: keep it unset.
- Only one `vite preview` can run per project (pass `--bypass-lock`).
- Capacitor push `register()` crashes without `google-services.json`; it is gated by the `__PUSH__` build flag.
- `infra/main.bicep` must not declare the site's `config/appsettings`: it replaces every setting and would wipe the AI
  keys on each deploy. `deploy.ps1` adds settings with `az staticwebapp appsettings set`, which merges.
- Static Web Apps answers every CORS preflight itself, without CORS headers. Calls from the app must be "simple"
  (plain-text `POST`, no custom headers; backup wraps method and key in the body), and the API rejects other websites
  (`allowedCaller`). Local test servers do not show this, so probe the live site from the app origin.
- **Groq answers 403 to Azure East Asia (Hong Kong)**, so the site and API run in East US 2 (West Europe was closed to
  new sites). Check the model in the API's reply after any region change.
- The owner's PC has Windows animation effects off and no GPU, so test lite mode and reduced motion on it.
- Android release builds are R8-shrunk: smoke-test the release APK after adding plugins. Its WebView is not debuggable,
  so drive it with `adb shell uiautomator dump` and `input tap`; set the emulator's animation scales to 0, because the
  software-GPU emulator on this PC otherwise hangs. Cold-boot it (`-no-snapshot`); a quick-boot snapshot hung.

## Open items

- Delete the old East Asia site `nakshatra-zsbchd` (still serving 1.2.1) once the owner agrees.
- Owner: roll the Groq and Cloudflare keys pasted in chat; turn on Groq Zero Data Retention.
- Publish: follow `store/play-console.md` (every Console question answered); new personal Play accounts need a
  12-tester, 14-day closed test. A contact email on the listing doubles as the privacy contact.
- Back up `keystore/` and `keystore.properties` outside this computer.
- Review Hindi and interpretation text with a native speaker and a practising jyotishi (Hindi rewritten 24 December).
- Test on a physical phone; iOS not built.
