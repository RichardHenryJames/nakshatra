# Play Console answers

Check these against the build you upload. They differ depending on whether AI answers are enabled.

## Data safety

### Release build (cloud backup and AI answers, no Firebase file)

AI answers are on by default and can be turned off in Settings; a line at the top of the chat says what is sent before the
first question. Cloud backup is off until turned on; it is end-to-end encrypted and needs no declaration (confirm before
submitting). AI answers do:

| Question | Answer |
|---|---|
| Collects data | Yes |
| Data types | Personal info → *Other info* (birth date, time and place; the name is **not** sent); Messages → *Other in-app messages* (questions and recent chat); App activity → *Other user-generated content* (reported answers); Device or other IDs (a random ID for the install, for the free daily limit) |
| Collected or shared | Collected. Groq and Cloudflare act as service providers, which Play does not count as sharing. |
| Processed ephemerally | Yes (nothing is stored), once Groq **Zero Data Retention** is on. Reported answers: no (kept 180 days for safety review). |
| Required or optional | Optional (users can turn AI answers off) |
| Purpose | App functionality; the ID and reports also fraud prevention, security and compliance |
| Encrypted in transit | Yes |
| Deletion requests | Via the contact email on the listing |

Providers checked 24 December 2026: neither Groq nor Cloudflare Workers AI trains on this data.

If Play review asks for explicit consent (its User Data policy covers third-party AI), add one tap-to-accept step before the
first AI question.

### Build with push alerts (`android/app/google-services.json` present)

- Also collects **Device or other IDs** (Firebase installation ID and token): optional, app functionality and developer
  communications, encrypted in transit, not shared. Deleted when the user turns alerts off.

## Other declarations

- **Privacy policy URL:** `https://ambitious-cliff-0e60a1f00.3.azurestaticapps.net/privacy.html` (use your domain once connected;
  add your contact email to `public/privacy.html` first).
- **Ads:** No.
- **App access:** All features available without login.
- **Content rating (IARC):** no violence, sexual content, gambling or user-to-user communication.
- **Target audience:** 18+ keeps the app outside the Families policy. The app already refuses marriage and love timing for minors.
- **AI-generated content:** AI answers have an in-app **Report** button and a server-side safety prompt; crisis messages are never
  sent to the model and show helplines instead, and anything that is not astrology (such as requests for code) is refused.
- **Health:** not a health app. **Financial features:** none.
- **Permissions:** `INTERNET`, `ACCESS_NETWORK_STATE`, `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED` and `WAKE_LOCK` (to
  restore reminders after a restart), plus `com.google.android.c2dm.permission.RECEIVE` from the Firebase messaging library (idle
  until push alerts are configured). The exact-alarm permission is removed.
