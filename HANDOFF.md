# Nakshatra: project handoff

Read this first in a new session, then keep it current. It records what the owner asked for, what exists, the
decisions taken and what is still open. Last updated: 30 December 2026 (source version 1.5.0; website deployed, signed
bundle built and smoke-tested; Play listing saved as draft; release not yet sent).

## Where the 1.5.0 release stands (30 December 2026, 00:30 IST)

Done on this PC (has the upload key):
- Pulled 1.5.0; typecheck, lint, 223 unit tests and 72/72 Playwright cases pass. One test fix: `tests/e2e/contrast.spec.ts`
  now probes several x positions across a text line when deciding it sits under the tab bar (the raised Ask button's rim
  overlapped the "Moon – Moon" dasha line at 320×640 and was flagged although it reads fine).
- **Website deployed** with `./infra/deploy.ps1` (https://yellow-tree-02f89cc0f.6.azurestaticapps.net). Verified live from
  a fresh browser: `/#/rashifal?sign=11&date=2026-12-29` opens Meena for that date in English and Hindi, no birth form.
- **Signed bundle built**: `release/Nakshatra-1.5.0.aab` (versionCode 10500, 17.3 MB), signed with `keystore/upload.jks`
  (same SHA-256 as the Play-accepted 1.4.0: `86:D8:08:25:…:03:99`). Copy and listing files are in
  `Downloads\Nakshatra Play Store` (re-run `node scripts/play-kit.mjs` after editing `store/listing.md`).
- **Emulator smoke test (Pixel_9_Pro, Android 16, release build with live ad IDs, Google test ads)** passed: guest first
  open on Rashifal; save a rashi; add Patna; Rahu Kaal reminder (alarm at 11:51:51) and vrat reminder (08:00 on the vrat
  date) set and removed (alarms cancelled); copied link is `…/#/rashifal?sign=11&date=2026-12-30`; share sheet carries
  it; profile created; Live Sky scrub and Next Full Moon (22 Jan 2027 17:47 Patna, 100% lit); widget added from the
  launcher, tap opens the app and the widget then shows the sign, tithi, Rahu Kaal and next vrat; Ask answers with no ad;
  Hindi; airplane-mode relaunch shows Today in Hindi. **Not done: a physical low/mid-range phone** (none was attached).
- **Play Console draft saved** (Main store listing → Default store listing, which is **en-US**, plus hi-IN): new title,
  short and full descriptions (see "Store search research" below) and all 36 new screenshots (phone PNG, 7- and 10-inch
  JPG; each set 1–6 in order; Foldable left empty). The review step is reached and shows no errors.

Still to do (needs the signed-in Play Console in Chrome; Computer Use lost desktop access mid-way because the Windows
session stopped being the active console session, so unlock/reconnect first):
1. On the listing's Review step choose the **AI asset declaration** (Don't label / Label as created or edited using AI).
   Owner's call: the in-app art (tarot, planets) was upscaled with Real-ESRGAN (`scripts/upscale-art.py`). Then **Save**.
2. Test and release → Production → Create new release: upload `Nakshatra-1.5.0.aab`, paste the English and Hindi release
   notes from `store/listing.md`, review, save.
3. Publishing overview → send the listing and the release for review together (owner must approve the send).
4. After release, watch visitors, installs and conversion per locale (see research below).

Practical notes: C: had only ~1.7 GB free and the Android emulator refuses to boot below ~2 GB (about 86 GB of year-old
`sc.*.etl` trace logs in `%TEMP%` are locked by a security agent and can't be deleted). The old 1.4.0 listing text on Play
was hard-wrapped; `store/listing.md` is now one line per paragraph so pasting doesn't leave odd line breaks.

## Store search research (30 December 2026)

Method: Google autocomplete (India), Google Play and App Store India search results for rashifal, aaj ka rashifal,
kundli, kundli in hindi, kundli matching, panchang, hindi horoscope, astrology; competitor titles and review counts.

- What people want: (1) **daily check**: `rashifal today`, `aaj ka rashifal` + sign, `panchang today`, `rahu kaal today` +
  city; (2) **seasonal** now: `rashifal 2027`, `… in hindi`, `… by date of birth`; (3) **tool**: `free kundli`, `janam
  kundli`, `kundli in hindi`, `kundli milan by name`, `kundli app free download`; (4) **timing questions**: `shadi kab
  hogi`. Hinglish (Roman script) dominates, so the English listing carries the transliterated terms.
- Competition: head terms are held by AstroSage (≈800K Play reviews), Astrotalk (≈1.5M), Astroyogi and other paid
  astrologer-call apps. "aaj ka rashifal" and "rashifal" are weakly held (many top apps have 10–500 installs on Play,
  single-digit ratings on iOS), so that is the winnable ground. "Rashifal 2027 in Hindi" (Nithra, 9.8K reviews) leads
  the seasonal term; our app has no 2027 rashifal content (only the website's `*-2027` pages), so the store text claims
  only the 2026/2027 festival calendar.
- Decisions: title stays "Rashifal & Kundli by Nakshatra" (exactly 30; leads with the two biggest terms). Short
  description (80): "Aaj ka rashifal, janam kundli, panchang, Rahu Kaal. Hindi & English. No sign-up." (no "Free": Play
  warns). English full description gained horoscope, janam kundli, birth chart, gun milan, "shaadi kab hogi?", "job kab
  lagegi?", aaj ka panchang and Rahu Kaal; Hindi gained होरोस्कोप, गुण मिलान, शादी कब होगी, आज का पंचांग. Ranking
  also depends on installs, ratings and retention, so no title guarantees a top spot.
- Baseline from Play Console (28 days to 28 Dec): 20.6K device impressions, 54 store visitors, 7 install clicks,
  listing conversion 9.5–12.9%. Impressions are plentiful but few open the page, so the search-result icon, title and
  rating matter most; test the icon/first screenshots with a store listing experiment after this release.
- **iOS** is not built (needs an Apple developer account and a Mac or cloud build). Prepared if it is ever done: name
  "Rashifal & Kundli: Nakshatra" (28), subtitle "Aaj Ka Rashifal, Panchang" (25), keywords (≤100) `janam,kundli
  milan,horoscope,hindi,rahu kaal,vrat,muhurat,tithi,gun milan,manglik,2027,jyotish`. On the App Store "aaj ka rashifal"
  returns only 6 weak apps, so an iOS app could rank first quickly. Owner chose Android only for now.

## Next Play Console session: release 1.5.0 and update the listing

**Nothing was submitted to Play from the 1.5.0 development session.** Use the logged-in Play Console session and select
the **existing** app `app.nakshatra.jyotish`, currently listed as “Nakshatra: Aaj Ka Rashifal”. Do not create a new app
or change the package name or signing key. The launcher can continue to say “Nakshatra”.

| Field | Existing default English listing | हिन्दी (hi-IN) |
|---|---|---|
| App name | Rashifal & Kundli by Nakshatra | राशिफल और कुंडली: नक्षत्र |
| Short description | Aaj ka rashifal and kundli in Hindi & English. No sign-up needed. | आज का राशिफल और जन्म कुंडली। रजिस्ट्रेशन की ज़रूरत नहीं। |

1. Pull the 1.5.0 source. Deploy its web build with the Azure commands below before releasing Android: the old website
   doesn't read the shared sign/date parameters. Confirm a fresh browser opens `/#/rashifal?sign=11&date=2026-12-29`
   to Meena for that date without asking for birth details. On the machine with the existing Play upload key, use the
   Android build commands below with the production URLs. `npm run android:aab` must produce a **signed**
   `Nakshatra-1.5.0.aab` (10500) and stage it,
   listing text, icon, feature graphic and screenshots in `Downloads\Nakshatra Play Store`. An old 1.4.0 bundle or a
   debug APK is not a release deliverable. This checkout does not have the upload key; do not generate a replacement.
2. Before production, smoke-test the signed build on Android: guest first open, save a rashi, add a city, tap a
   vrat/Rahu Kaal reminder and remove it, add the widget and tap back into the app, share a link to the same sign/date,
   and scrub Live Sky and use Next Full Moon. Check both languages, an offline return, a low/mid-range phone, and that
   Ask still never shows ads.
3. In **Grow users → Store presence → Main store listing**, replace both localized titles, short descriptions and
   full descriptions using [store/listing.md](store/listing.md). Replace the screenshots in each locale/device set
   with the numbered assets: **Rashifal → Kundli → Ask → Today → Match → Vrats & festivals**. Keep the existing icon
   and feature graphic unless you reviewed new ones. The install badge was 10+ on 29 December; use familiar search
   words in the title without claiming a rename by itself will grow traffic.
4. Create the production release with the 1.5.0 AAB and localized 1.5.0 release notes from the listing. Keep Ads = Yes,
   the existing age targeting and existing data safety answers after reviewing them. The new reminders and widget use
   on-device data, no Firebase or new network destination, and no new permissions. Submit the listing and the new
   build together so the live screenshots match the app.
5. After release, watch listing visitors, first-time installs and conversion by locale and traffic source. If visitors
   are low, work on discovery. If visits don't convert, test the opening screenshots first; Play listing experiments
   can test graphics/descriptions, not the title.

### What changed in 1.5.0

- Android starts on Rashifal before birth details. Guests can save a Moon sign and choose a city; existing profiles
  still open personalized Today. The full intro is still available in Settings; Android no longer forces it on launch.
- The reading comes before the score and sign grid. Daily timing shows tithi, Rahu Kaal and an upcoming observance.
  Sign-only shares open a fixed sign and date without carrying birth details or the user's name.
- Individual occasion reminders are opt-in, separate from the existing 60-day daily notes. Vrat reminders start at
  8 am in the timing city and Rahu Kaal reminders use the window start; Android may delay inexact notifications.
- The Android home-screen widget caches 30 days locally after opening the app with the widget installed. It follows
  the chosen city's date (or the device clock without a city) on Android's widget update schedule. The launcher add
  flow is opt-in. The widget and reminder additions don't require Firebase.
- Today/Tomorrow has a moving pill, and Live Sky previews the thumb immediately, updates the wheel in short batches,
  and settles on the exact date. Now and Next Full Moon are quick actions. Reduced motion is still respected.

Verification on 29 December: typecheck, lint, production web build, 223 unit tests, and all 72 Playwright cases across
the full run and the targeted contrast/layout rerun. The Android debug APK built as 1.5.0 (10500); SDK tooling verified
the widget receiver in the packaged manifest. All 36 Play screenshots were regenerated and checked for order and dimensions.
No Android device was attached, so the signed, on-device smoke test and production upload are still pending.

## Goal (the owner's words, tidied)

- A top-notch Vedic astrology app, better than existing ones (Reva and others), with the best features of each.
- Ship it as an Android AAB/APK and a website (great on mobile), production-ready, no bugs, not laggy. The owner
  dropped the Windows desktop app on 25 December 2026.
- Ultra-premium deep-black "space" design: cinematic opening (stars → Saturn → Earth → app), 4K visuals on desktop and
  equally sharp on phones, fluid motion, respect reduced motion, consistent on every screen.
- Free, private, with mass reach: search-friendly (SEO, sitemap), shareable and viral. The owner will buy a domain and
  send it so it can be plugged in.
- Earn from the Android app with Google AdMob ads (owner, 28 December 2026), kept gentle and never in Ask.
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
| Website | Live (1.3.0, with a Google Play badge since 26 December): https://yellow-tree-02f89cc0f.6.azurestaticapps.net |
| Code | https://github.com/RichardHenryJames/nakshatra (public) |
| Android | **1.4.0 (10400, with ads) is live on Play since 28 December 2026.** `release/Nakshatra-1.4.0.aab`, signed with the upload key in `keystore/` (not in git). 1.4.0 was smoke-tested as a debug build with Google's test ads on an Android 16 emulator (banner, Ask without ad, interstitial, dialog), and the shipped release bundle was run on the emulator with the live ad IDs (consent passed; banner and interstitial showed as test ads). Earlier: 1.3.0 release APK smoke test (first-visit chat to a live AI answer; 1.2.3: welcome → rashifal → Back, birth form; 1.2.0: kundli PDF share, festival calendar; 1.1.0: 60 reminders, card sharing, data kept after restart) |
| Ads | AdMob app **Nakshatra: Aaj Ka Rashifal** (`ca-app-pub-2225161543339119~1103924870`, same publisher as IRL and Plax); units: Banner `…/4263394500`, Interstitial `…/6115532222`. Android only; the website has none. See "Ads" below |
| AI answers | Live: English on Groq (1–4 s), Hindi/Hinglish on Cloudflare Gemma (8–10 s) |
| Play Store | **Live since 26 December 2026:** https://play.google.com/store/apps/details?id=app.nakshatra.jyotish (Production, 10400 / 1.4.0; 8 countries; en-US and hi-IN listings; target age 18+). On 28 December, submissions 6 and 7 published the ads release, Ads = Yes, Advertising ID = Yes (advertising, analytics, fraud prevention), the new Data safety form (install ID, approximate location, app interactions, crash logs and diagnostics shared for ads) and listing text without "No ads". Upload files: `Downloads\Nakshatra Play Store` |
| Domain | Not bought; on hold (see below) |
| Push alerts | Code ready; needs the owner's Firebase file (see below) |

Tests: 214 unit tests (`npm test`, 7 of them for the ad rules) and 68 Playwright phone/desktop-browser/layout/contrast/sharpness/backup/Ask tests
(`npm run test:e2e`) passed on 28 December 2026. With four workers this PC can time out a few; `--workers=2` passes.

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
- **Get it on Google Play** (Google's official English and Hindi badges) on the welcome page, More, About and the public
  pages; hidden in the Android app and on iPhone/iPad. The link carries `utm_source=website` for Play Console.

## Daily content (no uploads needed)

- The rashifal, daily score, panchang and festival dates are calculated on the phone for whatever date it is, offline.
  Screens move to the new day by themselves (`useNow`), and reminders are scheduled 60 days ahead.
- The Moon stays two to three days in a sign, so each house has three wordings that take turns daily
  (`moonReading` in `src/oracle/factors.ts`; a unit test checks no two days in a row read the same).
- Yearly jobs: the website's search pages are for 2027 (`YEAR` in `src/seo/prerender.ts` and the `*-2027` pages), so
  move them on in autumn 2027; Google Play also asks for a newer target Android version about once a year.

## Ask and AI answers

- On-device jyotish engine (EN/Hindi/Hinglish), always available and offline; questions other than "when" also get the
  next months' good and careful phases.
- **AI answers are on by default** (owner's choice: no consent button). A line at the top of the chat says what is sent,
  Settings turns it off (`cloudAi`; `aiChoice` marks a real choice, so older "off" defaults become on). Google's User Data
  policy covers third-party AI: if Play review asks for explicit consent, add one tap-to-accept step.
- **Answer quality** (25 December 2026, after the owner said users were not impressed; the old answers were capped at 110
  words, saw little of the chart and got lordships wrong):
  - The app computes what the model needs: house lords, each planet's lordships, the topic's houses, karakas and D9, the
    dasha down to pratyantar, the next 12 months as dated phases (`src/astro/timeline.ts`) and Jupiter/Saturn/Rahu sign
    changes. The server decides the "when" window and the remedy.
  - Fixed layout: a bold verdict, "What your chart says", "Your timeline", "What to do now", one question back, and three
    follow-up buttons. A reply to that question gets a short answer without repeating. A short reply keeps the last topic.
  - `api/src/lib/facts.mjs` checks house-lord claims (English, Hindi, Hinglish); a wrong one goes to one more model.
  - Check prompt changes on real model output: models misread loosely worded facts (lord vs occupant), so word them out.
- **Models**: English → Groq `gpt-oss-120b` (low reasoning, 1–4 s), then `qwen3.8-27b`, `gpt-oss-20b`; Hindi/Hinglish →
  Cloudflare `gemma-4-26b` first (natural, accurate Hindi, 8–10 s), then Groq `qwen3.8-27b`; each falls back to the rest.
  Rejected: Gemini's free tier (trains on the data, bans personal data), Cerebras (card), DeepSeek (not on Cloudflare's
  free plan), GLM-4.7-flash (weak).
- The server builds the prompt from validated chart values: birth date/time/place, age, chart, dasha, transits, topic —
  **never the name** (greetings and the "your nature" title are also left out of chat history; earlier answers are cut
  to their opening and closing question). Hindi questions get Hindi names, dates and dasha words; Hinglish is detected so
  it is answered in Roman letters. Mantras come from a fixed list; the remedy is one of a fixed few (models invented
  others). Request bodies up to 40 KB (long Hindi chats).
- Guardrails: crisis and death questions and off-topic requests (code, homework, news) never reach the model or are
  refused; code in a reply is discarded. 10/minute and 200/day per IP, 25/day per install, 1,000/day total. Reported
  answers are kept 180 days in the `reports` container. Without keys or a connection, the on-device answer shows quietly.
- **First visit without a profile**: "Ask a question" opens a chat that collects name, birth date, time and place
  (parses EN/Hindi/Hinglish, `src/oracle/details.ts`), then answers the question.
- **Keys** (in the Static Web App settings only): Cloudflare and Groq added on 25 December 2026. Free quotas: Groq 100
  requests and 200K tokens a day, 8K tokens a minute, per model (about 200 answers a day); Cloudflare 10,000 neurons
  (about 330 Gemma answers a day). If it runs out, Groq's paid Developer plan costs about ₹0.1 an answer. Both keys were
  pasted in chat, so the owner should roll them; then `./infra/set-ai-keys.ps1`. Never put keys in git or in the app
  (anyone can unzip an APK).
- There is **no database**: profiles and chats stay on the device.

## Ads (Android only, added 28 December 2026)

- Code: `src/platform/ads.ts` (consent, AdMob, banner, interstitial) and `src/platform/adPolicy.ts` (pure rules, tested in
  `tests/unit/ads.test.ts`). `App.tsx` starts ads 3 s after the opening ends and a profile exists; `Layout.tsx` calls
  `adsScreen(pathname)` on every screen change. The web build never loads the plugin.
- Consent: Google UMP first (`requestConsentInfo`, form where required, Settings → "Ad privacy choices" when the
  privacy-options form is required). If the check fails (offline, or AdMob has not yet registered a new app: the log said
  "Publisher misconfiguration" on 28 December, fixed by publishing the consent message) ads retry 3 times, 90 s apart,
  then next launch. Content rating capped at
  Teen; not child-directed.
- Banner: adaptive, bottom, on reading screens only (Today, Rashifal, Panchang, Calendar, Muhurat, Tarot, Numerology, Sky,
  Kundli, More). Never on Ask, Match, Profiles, Settings, About, and hidden while a dialog is open. The plugin reports its
  height; `ads.ts` sets the CSS variable `--ad-h` (0 when no ad is loaded), which lifts the tab bar and page padding.
- Interstitial: only after 2 minutes in the app, every 5 reading screens, at least 3 minutes apart, at most 4 a day
  (saved in `localStorage` key `nakshatra.ads`), never over a dialog or in the background.
- Test vs live: `VITE_ADS_TEST=1` swaps in Google's sample **units**; the debug source set
  (`android/app/src/debug/AndroidManifest.xml`) swaps in Google's sample **app ID**, so debug builds never touch live
  ads. Android emulators are test devices by default (Google's docs), so a release (live-ID) build can be smoke-tested on
  an emulator and shows ads labelled "Test Ad"; never do it on a phone that is not registered as a test device, and never
  tap a live ad (account ban risk). Release check for 1.4.0 (28 December): universal APK built from the shipped AAB with
  bundletool (`vanishr\.tools\bundletool-all-1.18.3.jar`, signed with the debug key so it installs over a debug build):
  banner and interstitial both appeared.
- Manifest: `APPLICATION_ID` meta-data in `android/app/src/main/AndroidManifest.xml`; the SDK merges in `AD_ID`.
- `public/app-ads.txt` carries the publisher line. AdMob's check reads it from the developer website on the Play
  listing (the Azure site, added 28 December 2026 in Store settings; it shows on the store page).
- Play declarations for 1.4.0: Ads = Yes, Advertising ID = Yes, Data safety updated (see `store/play-console.md`).
- Revenue is near zero until installs grow; ad serving stays limited until AdMob finishes reviewing the app.

## Decisions and why

- **Free, no sign-up, on-device calculation**: trust is the differentiator against paid-consultation apps. **Ads (owner's
  decision, 28 December 2026, replacing "no ads"):** the Android app shows AdMob ads; the website stays ad-free. All
  "no ads" wording (app text, SEO pages, README, listing, privacy policy) was rewritten to say so; keep EN and HI in step.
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
- The Play account is an organisation account, so no closed test is needed; rashifal 2027 peaks now.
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
| `src/platform` | Native bridges, notifications, updates, invites, sharing, ads |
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
- A **debug** build's WebView is debuggable: `_android` from `playwright-core` (`android.devices()`, `device.webView({ pkg:
  'app.nakshatra.jyotish' })`) drives it with the usual locators, much easier than `input tap`. The Pixel_9_Pro AVD
  (Play Store image, `-port 5600`) is slow for several minutes after first boot while Play Services updates; wait.

## Open items

- **Ads need a published AdMob consent message for every app.** Without one the consent check (UMP) fails with
  "Publisher misconfiguration", `canRequestAds` stays false, and no ad is requested anywhere in the world. Debug builds
  hide this because Google's sample app ID has its own form. On 28 December "Nakshatra and IRL EEA UK consent" (AdMob →
  Privacy & messaging → European regulations; Consent / Do not consent / Manage options; privacy URLs set) was published
  for both apps; Plax has its own. A new app needs adding to a message before launch.
- AdMob status, 28 December evening: IRL and Plax "Ready, ad serving enabled"; **Nakshatra "Requires review, limited ad
  serving"**. The developer website is on the Play listing and `app-ads.txt` is served (200, text/plain), but "Verify
  app → Check for updates" still said the details don't match, most likely because AdMob had not crawled the new website
  yet. Check again after 24 hours (AdMob → Apps → View all apps → Nakshatra → Verify app).
- Delete the old East Asia site `nakshatra-zsbchd` (still serving 1.2.1) once the owner agrees.
- Owner: roll the Groq and Cloudflare keys pasted in chat; turn on Groq Zero Data Retention.
- Play: a contact email on the listing doubles as the privacy contact.
- Back up `keystore/` and `keystore.properties` outside this computer.
- Review Hindi and interpretation text with a native speaker and a practising jyotishi (Hindi rewritten 24 December).
- Test on a physical phone; iOS not built.
