# Play Console answers

Check these against the build you upload. They differ depending on whether Cloud AI is enabled.

## Data safety

### Release build (with cloud backup, no `VITE_AI_ENDPOINT`, no Firebase file)

- Does your app collect or share any required user data types? **No.** Everything is processed on the device. The optional cloud
  backup is end-to-end encrypted on the device (Play does not require declaring end-to-end encrypted data; confirm before submitting).

### Build with push alerts (`android/app/google-services.json` present)

- Collects **Device or other IDs** (Firebase installation ID and token): optional, app functionality and developer communications,
  encrypted in transit, not shared. Deleted when the user turns alerts off.

### Build with Cloud AI enabled

| Question | Answer |
|---|---|
| Collects data | Yes |
| Data types | Messages → *Other in-app messages* (chat questions and recent answers); App activity → *Other user-generated content* (reported answers) |
| Personal info | Name, birth date, time and place are **not** sent. Only calculated chart placements are sent with a question. |
| Collected or shared | Collected. The AI model provider acts as a service provider, which Play does not count as sharing. |
| Processed ephemerally | Chat: yes (not stored by the proxy). Reports: no (kept for safety review). |
| Required or optional | Optional (off until the user turns it on) |
| Purpose | App functionality; reports: fraud prevention, security and compliance |
| Encrypted in transit | Yes (serve the proxy over HTTPS only) |
| Deletion requests | Via the contact email on the listing |

Also confirm your model provider’s data-retention terms match this.

## Other declarations

- **Privacy policy URL:** `https://ambitious-cliff-0e60a1f00.3.azurestaticapps.net/privacy.html` (use your domain once connected;
  add your contact email to `public/privacy.html` first).
- **Ads:** No.
- **App access:** All features available without login.
- **Content rating (IARC):** no violence, sexual content, gambling or user-to-user communication.
- **Target audience:** 18+ keeps the app outside the Families policy. The app already refuses marriage and love timing for minors.
- **AI-generated content:** Cloud AI answers have an in-app **Report** button and a server-side safety prompt; crisis messages are never
  sent to the model and show helplines instead.
- **Health:** not a health app. **Financial features:** none.
- **Permissions:** `INTERNET`, `ACCESS_NETWORK_STATE`, `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED` and `WAKE_LOCK` (to
  restore reminders after a restart), plus `com.google.android.c2dm.permission.RECEIVE` from the Firebase messaging library (idle
  until push alerts are configured). The exact-alarm permission is removed.
