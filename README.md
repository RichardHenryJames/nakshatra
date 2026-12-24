# Nakshatra

A private, explainable Vedic astrology app: kundli, daily guidance, AI jyotish chat, guna milan, panchang and muhurat.
One TypeScript codebase ships as a **web app (PWA)**, an **Android app (AAB/APK)** and a **Windows desktop app**.

Website: https://ambitious-cliff-0e60a1f00.3.azurestaticapps.net · Project notes: [HANDOFF.md](HANDOFF.md)

## Features

- **Kundli**: Lahiri sidereal positions computed on-device, whole-sign houses, North and South Indian charts, Navamsa,
  Vimshottari dasha, yogas, Manglik, Kaal Sarp, Sade Sati and name letter. Unknown or approximate birth times are handled openly.
- **Today**: daily score from Chandra bala, Tara bala and classical gochar, with the reasons, lucky picks, Rahu Kaal and a week view.
- **Ask Nakshatra**: an on-device jyotish engine in English, हिन्दी and Hinglish that explains every answer and gives dasha + Jupiter
  timing windows. It refuses to predict death, shows helplines for crisis messages and never sells remedies.
  An optional cloud AI can be switched on (see below).
- **Match** (36-point ashtakoota) with partner invite links, **Panchang**, **Shubh Muhurat**, live sky map, tarot, numerology,
  share cards, multiple profiles.
- Android daily notification; optional end-to-end encrypted cloud backup; light and dark themes; offline; no account, no ads.
- A cinematic space opening, and public search pages in English and Hindi (panchang, rashifal, kundli matching and more).

## Requirements

Node 22+. For Android: JDK 21 and the Android SDK (API 36) with `ANDROID_HOME` set. Desktop builds run on Windows.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Web app at http://localhost:5173 |
| `npm run build` | Type-check and build the web app into `dist/` |
| `npm test` / `npm run lint` / `npm run typecheck` | Unit tests, ESLint, TypeScript |
| `npx playwright install chromium` then `npm run test:e2e` | End-to-end tests: phone, desktop web and Electron (run `npm run build` first) |
| `npm run android:key` | Create the Play upload key (once; back it up) |
| `npm run android:aab` | Signed release bundle → `release/Nakshatra-<version>.aab` |
| `npm run android:apk` | Debug APK for a device |
| `npm run desktop` / `npm run desktop:dist` | Run the desktop app / build `release/Nakshatra-Setup-<version>.exe` |
| `npm run assets` | Regenerate every icon and graphic from `scripts/make-assets.mjs` |
| `npm run screenshots` | Regenerate store screenshots |
| `npm run places` | Refresh the offline place database from GeoNames |

The version in `package.json` drives the web, desktop and Android version (`versionCode` = major×10000 + minor×100 + patch).
Bump it before every store upload.

## Web hosting

`./infra/deploy.ps1 [-Subscription <id>] [-Domain www.example.in]` publishes the site and the backup API to Azure Static
Web Apps (free tier). Run `az login` first; `-Domain` connects your own domain once its CNAME record exists.
`dist/` is also a plain static site, so any HTTPS host works for the app itself. The privacy policy is at `/privacy.html`.

Android push alerts switch on when `android/app/google-services.json` (from a free Firebase project) is present.

## Optional cloud AI

The model key stays on your server, never in the app.

```powershell
# 1. Run the proxy (see server/.env.example for all settings)
$env:OPENAI_API_KEY = '...'; $env:OPENAI_MODEL = '<model>'
$env:ALLOWED_ORIGINS = 'https://localhost,app://nakshatra,https://<your-web-host>'
npm run server          # or: docker build -t nakshatra-ai server

# 2. Build the apps pointing at it (HTTPS in production)
$env:VITE_AI_ENDPOINT = 'https://<your-proxy-host>'
npm run android:aab
```

Users then turn on **Cloud AI answers** in Settings. Without the endpoint the toggle is hidden and nothing leaves the device.
Azure OpenAI is supported with `AZURE_OPENAI_ENDPOINT`, `AZURE_OPENAI_API_KEY` and `AZURE_OPENAI_DEPLOYMENT`.
The proxy rate-limits each client and caps total daily calls (`DAILY_REQUEST_CAP`). An `Origin` header can be forged outside a
browser, so also set a spending limit with your model provider.

## Project layout

| Path | Contents |
|---|---|
| `src/astro` | Calculations (pure TypeScript) |
| `src/oracle` | On-device chat engine |
| `src/content`, `src/i18n` | English and Hindi text |
| `src/screens`, `src/components` | UI |
| `android/`, `electron/`, `server/` | Android project, desktop shell, AI proxy |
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
8. For the desktop installer, add a code-signing certificate to avoid the Windows SmartScreen warning.

## Credits and licences

Astronomy Engine (MIT), GeoNames place data (CC BY 4.0), NASA Earth Observatory imagery, Space Grotesk (SIL OFL),
Lucide (ISC).
