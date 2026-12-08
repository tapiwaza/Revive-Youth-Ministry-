# Revive Youth Ministry website

Static site (plain HTML, CSS and JavaScript, no build step) served at
https://reviveyouthministry.com, with Firebase Firestore for live data.

## Pages
| Page | File |
|---|---|
| Home | `index.html` |
| Events calendar (month, list and full-year views, Sunday to Saturday) | `events.html` |
| Watch (recorded services) | `watch.html` (edit `assets/watch-data.js`) |
| Initiatives + anonymous Wednesday question box | `initiatives.html` |
| Charity + #AdoptAStar | `adopt-a-star.html` |
| Women's page | `womens-day.html` |
| Connect | `connect.html` |
| Admin: #AdoptAStar payments and events (not linked anywhere) | `admin.html` |

Shared look: `assets/site.css`. Shared header, footer, floating WhatsApp button and
social links: `assets/site.js` (change a link there once and every page updates).

## Everyday edits
- **Add an event:** open `admin.html` → **Events** → **Add event**. It shows on the calendar straight away. Meetings default to 8 PM (CAT). Only the fixed events (weekly Friday SSQ, #AdoptAStar dates) live in `assets/events-data.js`.
- **Add a recorded service:** add a line to `assets/watch-data.js` with the YouTube video ID.
- **Bank details / price / dates for #AdoptAStar:** `CAMPAIGN` in `stars.js`.
- **The Stars:** `stars-data.js`. Pseudonyms only. Never add real names, photos, grades or sizes.

## #AdoptAStar: how it works
1. A visitor picks an available Star and reserves it. The Star is locked to them (no double adoption).
2. They get a private page (`adopt-a-star.html?r=...`) with their EFT reference
   (`STAR-<PSEUDONYM>-<SURNAME>`) and the bank details. They can tap "I've paid".
3. An admin opens `admin.html`, signs in, and taps **Mark paid** when the money lands.
   The Star turns gold on the wall and the Parent's private page unlocks their Star card.
4. Unpaid holds are released automatically after 5 days. Admins can also **+5 days** or **Release**,
   and send a WhatsApp reminder.

## One-time Firebase setup (project `revive-youth`)
1. **Rules:** Firestore Database → Rules → paste all of `firestore.rules` → Publish.
2. **Sign-in methods:** Authentication → Sign-in method → enable **Google** and **Email/Password**.
3. **Authorized domains:** Authentication → Settings → Authorized domains → add
   `reviveyouthministry.com` and the Netlify domain(s).
4. **Turn off public sign-up:** Authentication → Settings → User actions → untick
   **Enable create (sign-up)**, so only accounts you create can exist.
5. **Shared admin login:** Authentication → Users → Add user (an email + a strong password).
   Then Firestore → `admins` → add a document whose ID is that email, with a field
   `password` (boolean) = `true`.
6. **Google admins:** Firestore → `admins` → a document whose ID is the Google email
   (e.g. `reviveyouthministriesza@gmail.com`), no fields needed.
7. Open `/admin.html` and sign in. The first admin sign-in opens the Star wall automatically.

Passwords never go in this repo. Change the shared password any time in Authentication → Users.
