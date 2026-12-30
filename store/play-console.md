# Publishing on Play Console: every question and answer

Listing text is in [listing.md](listing.md). The images are in the `Downloads\Nakshatra Play Store` folder that
`npm run android:aab` fills. Answers assume the release build with cloud backup and AI answers on, and no Firebase file.

## 1. Existing app

For 1.5.0, update the existing listing and release for `app.nakshatra.jyotish`. Do not create a new app.

| Field | Answer |
|---|---|
| App name | Rashifal & Kundli by Nakshatra |
| Default language | Keep the existing default English locale; update Hindi (hi-IN) under **Store listing → Manage translations** |
| App or game | App |
| Free or paid | Free (a free app can never become paid) |
| Declarations | Tick Developer Program Policies and US export laws |

## 2. App content (Policy → App content)

| Section | Answer |
|---|---|
| Privacy policy | `https://yellow-tree-02f89cc0f.6.azurestaticapps.net/privacy.html` (your domain once connected) |
| App access | All functionality is available without special access (no login) |
| Ads | **Yes**, my app contains ads (Google AdMob banner and interstitial, Android app only) |
| Target audience and content | Age group **18 and over** only. “Could your store listing unintentionally appeal to children?” **No** |
| News app | No |
| Government app | No |
| Financial features | My app doesn’t provide any financial features |
| Health apps | My app doesn’t have any health features (a horoscope’s “health” score is not one) |
| Advertising ID | **Yes**, for advertising or marketing, analytics and fraud prevention (the AdMob SDK adds the `AD_ID` permission) |

### Content rating (IARC)

Email address, then category **All Other App Types**.

| Question | Answer |
|---|---|
| Ratings-relevant content (violence, sexuality, language, drugs…) downloaded as part of the app? | No |
| Can users interact or exchange content with other users? | No |
| Content not in the initial download, including AI-generated content? | **Yes**; then **No** to violence, sexual content, language and drugs (answers are filtered) |
| Promotes or sells age-restricted products or activities? | No |
| Shares the user’s current location with other users? | No |
| Allows purchase of digital goods? | No |
| Cash rewards, crypto or NFTs? | No |
| Is it a web browser or search engine? | No |
| Is it primarily a news or educational product? | No |

## 3. Data safety

AI answers are on by default and can be turned off in Settings; a line at the top of the chat says what is sent before the
first question. Cloud backup is off until turned on and is end-to-end encrypted, which Play exempts from declaration.

**Overview**

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | Yes |
| Is all collected user data encrypted in transit? | Yes |
| Account creation | My app does not allow users to create an account |
| Can users log in with accounts created outside the app? | No |
| Do you provide a way for users to request that their data is deleted? | Yes (Settings → Delete all data; reports via the contact email) |
| Delete data URL | `https://yellow-tree-02f89cc0f.6.azurestaticapps.net/privacy.html#delete` |

**Data types** (the last four were added for Google AdMob with 1.4.0; all collected, none processed ephemerally):

| Data type | What it is here | Shared | Required or optional | Purposes |
|---|---|---|---|---|
| Personal info → *Other info* | Birth date, time and place (the name is **not** sent) | No | Optional | App functionality |
| Messages → *Other in-app messages* | The question and the last few messages of that chat | No | Optional | App functionality |
| App activity → *Other user-generated content* | An answer the user reports, with its question, deleted after 180 days | No | Optional | App functionality; Fraud prevention, security and compliance |
| Device or other IDs | A random install ID for the free daily limit; the advertising ID for ads | **Yes** | Required | App functionality; Advertising or marketing; Analytics; Fraud prevention, security and compliance |
| Location → *Approximate location* | Google AdMob, from the IP address | **Yes** | Required | Advertising or marketing; Analytics; Fraud prevention, security and compliance |
| App activity → *App interactions* | Google AdMob: ad impressions and taps | **Yes** | Required | Same three |
| App info and performance → *Crash logs* | Google AdMob SDK | **Yes** | Required | Same three |
| App info and performance → *Diagnostics* | Google AdMob: ad load and performance diagnostics | **Yes** | Required | Same three |

Groq and Cloudflare are service providers, so what goes to them is not "shared". "Other info" and "Other in-app messages"
could be declared ephemeral once **Zero Data Retention** is turned on in the Groq console; Cloudflare Workers AI (first for
Hindi and Hinglish) does not keep prompts. Neither trains on this data (checked 24 December 2026).

If review asks for explicit consent (the User Data policy covers third-party AI), add one tap-to-accept step before the
first AI question.

With push alerts (`android/app/google-services.json` present) also declare Device or other IDs for the Firebase token:
optional, app functionality and developer communications, deleted when the user turns alerts off.

## 4. Store settings and listing

| Field | Answer |
|---|---|
| Category | Lifestyle |
| Tags | Up to 5: pick the closest to astrology and horoscope |
| Contact email | Required and public; use one you are happy to show |
| Website | Optional: the site above, or your domain |
| App name, descriptions, release notes | From [listing.md](listing.md), for en-IN and hi-IN |
| Icon, feature graphic | `app-icon-512x512.png` and `feature-graphic-1024x500.png`; for hi-IN also `feature-graphic-hindi-1024x500.png` |
| Screenshots: phone, 7-inch and 10-inch tablet | The `screenshots` folder, split into `English` and `Hindi` |
| AI asset declaration | "Don't label assets" (owner's choice, 30 December). The backgrounds and people are AI-generated; Play asks for labels where regulations require them, and they can be turned on per image in the asset library |
| Countries | India, United States, United Kingdom, Canada, United Arab Emirates, Australia, New Zealand, Singapore |

## 5. Release

- **App signing:** keep **Google Play App Signing** (the default) and upload the AAB, which is signed with your upload key.
  Back up `keystore/` and `keystore.properties` somewhere private; never commit them.
- **Package name** `app.nakshatra.jyotish` is fixed for ever after the first upload.
- Permissions: `INTERNET`, `ACCESS_NETWORK_STATE`, `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED`, `WAKE_LOCK`,
  `com.google.android.c2dm.permission.RECEIVE` (Firebase messaging, idle until push is set up) and
  `com.google.android.gms.permission.AD_ID` (added by the AdMob SDK). None needs a declaration form beyond Advertising ID above.
- AI-generated content policy: covered by the “AI-generated” label, the **Report** button and the server-side safety prompt.
  Crisis messages never reach the model (helplines are shown) and non-astrology requests are refused.

## 6. Testing and production access

The owner's account is an organisation account, so it releases straight to production; no closed test is needed.

Personal developer accounts created after 13 November 2023 must run a **closed test with at least 12 testers opted in for 14
days in a row** before applying for production. Older and organisation accounts can release straight away.

1. **Testing → Closed testing** → new release → upload the AAB.
2. Add testers by email list or Google Group and send them the opt-in link. Recruit 15–20, so one dropping out does not reset
   you below 12. Ask them to open the app on several days and send feedback.
3. After 14 days, **Dashboard → Apply for production**. Review takes up to 7 days.

**Questions in the application.** Answer with what actually happened; the brackets are yours to fill.

| Question | Draft answer |
|---|---|
| How easy was it to recruit testers? | Pick the honest option |
| How engaged were your testers? | [N] testers opened it on [X] days and used rashifal, kundli, matching, panchang and Ask, much as real users would. |
| Summarise the feedback and how you collected it | Collected on [WhatsApp/email]. Main points: [1], [2], [3]. |
| Who is your intended audience? | Adults (18+) in India and Indians abroad who follow Vedic astrology: daily rashifal, kundli, kundli milan, panchang and vrat dates, in Hindi or English. |
| How does your app provide value? | Rashifal for all 12 rashis and a personal daily reading worked out from the user’s own kundli, with the reasons shown. Free kundli, 36-guna matching, panchang and vrat calendar that work offline, AI answers about their chart; no sign-up, no paid consultations; free with a few ads in the Android app. |
| Expected installs in the first year | 10K–100K (or your own estimate) |
| What did you change after testing? | [Fixes made from the feedback above.] |
| How did you decide it is ready for production? | Testers used every main feature for 14 days; no crashes in Android vitals; automated end-to-end, unit and accessibility tests pass; privacy policy and data safety reviewed. |
