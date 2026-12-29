# Nakshatra

A private, explainable Vedic astrology app: kundli, daily guidance, AI jyotish chat, guna milan, panchang and muhurat.
One TypeScript codebase ships as a **web app (PWA)** and an **Android app (AAB/APK)**.

Website: https://yellow-tree-02f89cc0f.6.azurestaticapps.net · Project notes: [HANDOFF.md](HANDOFF.md)

## Features

- **Kundli**: Lahiri sidereal positions computed on-device, whole-sign houses, North and South Indian charts, Navamsa,
  Vimshottari dasha, yogas, Manglik, Kaal Sarp, Sade Sati and name letter. Unknown or approximate birth times are handled openly.
- **Today**: daily score from Chandra bala, Tara bala and classical gochar, with the reasons, lucky picks, Rahu Kaal and a week view.
- **Aaj ka rashifal** for all 12 rashis, today and tomorrow, your own rashi first; in the Android app it opens before any
  birth details. Choose and save a sign without creating a profile, see what changed since yesterday, and share a link to
  the exact rashi and date. Pick a city for local tithi, Rahu Kaal and the next vrat. The readings stay current offline.
- **Ask Nakshatra**: an on-device jyotish engine in English, हिन्दी and Hinglish that explains every answer and gives dasha + Jupiter
  timing windows. It refuses to predict death, shows helplines for crisis messages and never sells remedies.
  Free AI answers add a dated 12-month timeline, a remedy and follow-up questions (see below). New visitors can simply
  ask; it collects the birth details in the chat.
- **Match** (36-point ashtakoota) with partner invite links, **Panchang**, **festival and vrat calendar**, **Shubh Muhurat**,
  live sky map (any date and time), tarot, numerology, share cards, kundli PDF, multiple profiles.
- Android daily notification, individual vrat/Rahu Kaal alerts, and a home-screen rashifal widget; optional end-to-end encrypted cloud backup; light and dark themes; offline; no account. Google AdMob ads in the Android app only (see `src/platform/ads.ts`); the website has none.
- A cinematic space opening (optional on Android), and public search pages in English and Hindi (panchang, rashifal, kundli matching and more).

## Requirements

Node 22+. For Android: JDK 21 and the Android SDK (API 36) with `ANDROID_HOME` set.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Web app at http://localhost:5173 |
| `npm run build` | Type-check and build the web app into `dist/` |
| `npm test` / `npm run lint` / `npm run typecheck` | Unit tests, ESLint, TypeScript |
| `npx playwright install chromium` then `npm run test:e2e` | End-to-end tests: phone and desktop browsers (run `npm run build` first) |
| `npm run android:key` | Create the Play upload key (once; back it up) |
| `npm run android:aab` | Signed release bundle → `release/Nakshatra-<version>.aab`, then the bundle, store images and listing text → `Downloads\Nakshatra Play Store` |
| `npm run android:apk` | Debug APK for a device |
| `npm run assets` | Regenerate every icon and graphic from `scripts/make-assets.mjs` |
| `npm run screenshots` | Regenerate store screenshots in both languages and all three device sizes. Ask uses a sample profile and a real on-device answer; no live AI is called. |
| `npm run places` | Refresh the offline place database from GeoNames |

The version in `package.json` drives the web and Android version (`versionCode` = major×10000 + minor×100 + patch).
Bump it before every store upload.

## Web hosting

`./infra/deploy.ps1 [-Subscription <id>] [-Domain www.example.in]` publishes the site and its API (backup and AI Ask) to
Azure Static Web Apps (free tier, East US 2, because Groq refuses requests from East Asia). Run `az login` first;
`-Domain` connects your own domain once its CNAME record exists. `dist/` is also a plain static site, so any HTTPS host
works for the app itself. The privacy policy is at `/privacy.html`.

Android push alerts switch on when `android/app/google-services.json` (from a free Firebase project) is present.

## Ask with AI

Ask answers with AI by default; people can turn it off in Settings, and a line at the top of the chat says what is sent.
The website's own API (`api/`) passes each question, with the birth details and computed chart facts (never the name), to
free models: English to [Groq](https://console.groq.com/keys) first, Hindi and Hinglish to Gemma on
[Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) first, each falling back to the other. An answer
that names the wrong planet as a house's lord goes to one more model. The keys stay on the server, never in the app. Add
them once, after deploying:

```powershell
./infra/set-ai-keys.ps1
```

Without keys or a connection, answers come from the device with no notice. Questions that are not astrology (such as
requests for code) are refused; crisis and death questions are answered on the device with care. Limits: 10 questions a
minute and 200 a day per address, 25 a day per install and 1,000 a day in total (`AI_PER_MINUTE`, `AI_IP_DAILY`,
`AI_DEVICE_DAILY`, `AI_DAILY_CAP`), and the free provider quotas are the hard ceiling (about 500 AI answers a day in
all; after that, answers come from the device). With no paid key there is no bill.

To point the apps at the API, build with `VITE_AI_ENDPOINT=https://<site>/api` (`deploy.ps1` prints the commands).
`GROQ_MODELS`/`CLOUDFLARE_MODELS` override the model list, and any other OpenAI-compatible service works with `AI_BASE_URL`,
`AI_API_KEY` and `AI_MODEL`.

## Project layout

| Path | Contents |
|---|---|
| `src/astro` | Calculations (pure TypeScript) |
| `src/oracle` | On-device chat engine |
| `src/content`, `src/i18n` | English and Hindi text |
| `src/screens`, `src/components` | UI |
| `android/`, `api/`, `infra/` | Android project, backup and AI API, Azure |
| `store/` | Play listing, Console answers, graphics, screenshots |
| `tests/` | Unit (positions checked against NASA JPL Horizons) and end-to-end tests |

## Release checklist

1. Add your contact email to `public/privacy.html`, deploy the web app, and use `/privacy.html` as the Play privacy policy URL.
2. Decide the package name now; `app.nakshatra.jyotish` cannot change after the first upload.
3. Back up `keystore/` and `keystore.properties` somewhere safe (both are git-ignored).
4. A “Nakshatra: Kundli, Astrology” app already exists on Play. Check the name and trademark before publishing.
5. Play Console: upload the AAB (Play App Signing), fill in [store/play-console.md](store/play-console.md) and
   [store/listing.md](store/listing.md).
6. New personal developer accounts must run a closed test with 12 testers for 14 days before production access.
7. Have a native Hindi speaker and a practising jyotishi review the interpretation text.

## Credits and licences

Astronomy Engine (MIT), GeoNames place data (CC BY 4.0), NASA Earth Observatory imagery, Space Grotesk (SIL OFL),
Lucide (ISC).
