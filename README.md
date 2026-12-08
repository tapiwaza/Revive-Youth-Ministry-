# Revive Youth Ministry website

Static site (plain HTML, CSS and JavaScript, no build step) served at
https://reviveyouthministry.com, with Firebase Firestore for live data.

## Pages
| Page | File |
|---|---|
| Home | `index.html` |
| Events calendar | `events.html` (edit `assets/events-data.js`) |
| Watch (recorded services) | `watch.html` (edit `assets/watch-data.js`) |
| Initiatives + anonymous Wednesday question box | `initiatives.html` |
| Charity + #AdoptAStar | `adopt-a-star.html` |
| Women's page | `womens-day.html` |
| Connect | `connect.html` |
| Admin for #AdoptAStar (not linked anywhere) | `admin.html` |

Shared look: `assets/site.css`. Shared header, footer, floating WhatsApp button and
social links: `assets/site.js` (change a link there once and every page updates).

## Everyday edits
- **Add an event:** add an entry to `assets/events-data.js` (examples at the top of the file).
- **Add a recorded service:** add a line to `assets/watch-data.js` with the YouTube video ID.
- **Bank details / price / dates for #AdoptAStar:** `CAMPAIGN` in `stars.js`.
- **The Stars:** `stars-data.js`. Pseudonyms only. Never add real names, photos, grades or sizes.

## #AdoptAStar: how it works
1. A visitor picks an available Star and reserves it. The Star is locked to them (no double adoption).
2. They get a private page (`adopt-a-star.html?r=...`) with their EFT reference
   (`STAR-<PSEUDONYM>-<SURNAME>`) and the bank details. They can tap "I've paid".
3. An admin opens `admin.html`, signs in with Google, and taps **Mark paid** when the money lands.
   The Star turns gold on the wall and the Parent's private page unlocks their Star card.
4. Unpaid holds are released automatically after 5 days. Admins can also **+5 days** or **Release**,
   and send a WhatsApp reminder.

## One-time Firebase setup (project `revive-youth`)
1. **Rules:** Firebase console → Firestore Database → Rules → paste all of `firestore.rules` → Publish.
   These replace the old rules and also cover the question box and Women's Day notes.
2. **Admin sign-in:** Authentication → Sign-in method → enable **Google**.
   Authentication → Settings → Authorized domains → make sure `reviveyouthministry.com` is listed.
3. **Admins:** Firestore → Start collection `admins` → add a document whose ID is the admin's
   Google email address (no fields needed). Repeat for each admin.
4. Open `https://reviveyouthministry.com/admin.html`, sign in, and tap **Set up the Stars** once.

The Firebase web config in `backend.js` is public by design; security comes from the rules.
