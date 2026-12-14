# CampusEats — BICS 3301 group project

One app, many shops: every member brings the shop they built in Weeks 1–8, and
adds one feature of their own. The app is React + Vite with Firebase Auth and
Cloud Firestore.

## Group members

Section 3 · Group 07 · **s3-lelaki-terakhir**

| Matric | Role | Shop | Feature | Folder |
| --- | --- | --- | --- | --- |
| 2412833 | Member | _to add_ | _to add_ | _to add_ |
| 2416229 | Member | _to add_ | _to add_ | _to add_ |
| 2417045 | Member | Hot Bird | 7 · Ratings and reviews | `src/features/ratings/` |
| 2417175 | Setup lead | Kafe Mahallah Faruq | 3 · Queue estimator | `src/features/queue/` |
| 2418497 | Member | _to add_ | _to add_ | _to add_ |

Setup lead also builds one feature. Groupmates: replace your row's `_to add_`
cells, add your shop to `public/api/vendors.json` and your feature to
`src/features/<name>/`.

## What is built (up to the Firebase milestone)

- Email/password and Google sign-in, protected routes.
- Roles — `student`, `vendor`, `admin` — in `users/{uid}.role`, with the UI and
  `firestore.rules` both enforcing them.
- Shops and menus stored in Firestore, read live with `onSnapshot`.
- Orders: place one order per shop, live status (Received → Preparing → Ready →
  Collected), cancel while Received.
- Vendor dashboard: open/closed, incoming orders, menu manager.
- Admin page: approve shop applications, which also promotes the owner to
  `vendor` in the same batch.
- Queue estimator (feature of 2417175) — described below.

PWA/offline install is **not** part of this milestone; it belongs to Weeks 11–12.

## My feature: queue estimator (3)

**What the student can do.** Before walking to a shop, see “About 24 minutes” on
the vendor card and a fuller estimate on the shop page: how many orders are
ahead, how long one order takes, and when the vendor last synced.

**Data.** Three fields on the shop document, `vendors/{vendorId}`:

| Field | Meaning | Default |
| --- | --- | --- |
| `prepMinutes` | minutes one order takes this shop | 8 |
| `queueOpen` | orders the shop has not finished | 0 |
| `queueUpdatedAt` | when the vendor last synced the count | – |

**Estimate.** `queueOpen × prepMinutes`; with nobody waiting the estimate falls
back to the cooking time itself (~8 min). Prices and data stay on the shop
document, so no new collection is needed.

**Rule.** Only that shop's vendor may change the three fields (admins may too).
`firestore.rules` checks both types and ranges — `prepMinutes` is an integer
1–60, `queueOpen` an integer 0–100 — and still refuses any change to
`approved` or `ownerUid`. Students read the fields with the shop document;
nobody else can write them.

**Why the vendor writes `queueOpen`.** Firestore rules let a student read only
their own orders, so a student cannot count the shop's queue. The vendor
dashboard already subscribes to that shop's orders, so while it is open it
copies the number of unfinished orders onto the shop document. This is the
Spark-plan-friendly alternative to a Cloud Function, and it is the main
limitation: if the vendor closes the dashboard the count stops updating.

**Where the code is.**

```
src/features/queue/
  queue.js            estimate + labels (pure functions, easy to test)
  useQueueEstimate.js reads the shop fields, returns the estimate
  QueueBadge.jsx      short badge on the vendor card
  QueuePanel.jsx      full panel on the shop page
  QueueSettings.jsx   vendor dashboard: prep time + live count sync
```

## My shop

**Kafe Mahallah Faruq (2417175)** — Mahallah Faruq, Block B, 7:00 am–10:00 pm.
Nine items across Rice, Noodles, Drinks and Snacks, all with the `2417175-`
prefix so five shops never clash. Data: `public/api/vendors.json`; seed it into
Firestore from `/seed` while signed in as an admin.

## Running locally

```bash
npm install
npm run dev
```

`.env.local` holds the Firebase web config and is git-ignored — never commit it.

## Group Firebase project (`s3-lelaki-terakhir`)

`.env.local` already points at the group project. If you are setting it up from
scratch, in the Firebase console for `s3-lelaki-terakhir`:

1. **Authentication → Sign-in method**: enable **Email/Password** (add **Google**
   if you want the Google button), and keep `localhost` in **Authorized domains**.
2. **Firestore Database → Create database**: production mode, region
   `asia-southeast1` (Singapore) is closest.
3. Publish the rules:

   ```bash
   firebase deploy --only firestore:rules
   ```

   or paste `firestore.rules` into Firestore → Rules → Publish.
4. **Storage**: not needed for this milestone.

First run:

1. Register your account in the app, then in Firestore open `users/{your-uid}`
   and set `role` to `"admin"` — that is the one manual step (Spark plan has no
   functions to bootstrap an admin).
2. Sign in, open `/seed` (dev builds only) to load the shops from
   `public/api/vendors.json`.
3. Each member must **own their shop**: in Firestore set that shop's `ownerUid`
   to the member's uid and keep `approved: true`. The seeded shops start with
   `ownerUid: null`, so without this step the member's `/dashboard` shows
   “You do not own a shop yet”.

## Deploying the live URL

`firebase.json` is set up for Firestore rules plus Hosting (`dist`, with an SPA
rewrite so `/vendor/:id` works on refresh).

```bash
firebase login
npm run build
firebase deploy --only hosting,firestore:rules
```

The live URL is `https://s3-lelaki-terakhir.web.app`. If Hosting has never been
set up in this project, open Firebase console → **Hosting → Get started** once
first.

## Contributing (group workflow)

1. `git pull origin main`, then branch: `git checkout -b shop-<matric>` or
   `feature-<name>`.
2. Add your shop as **data** (vendor + menu), not a second app.
3. Put your feature in `src/features/<name>/` and start every file with the
   feature name and your matric.
4. Commit as yourself with your matric: `[2417175] Queue: add estimator`.
5. Push and open a pull request; a groupmate reviews and merges.

## Credits — shops copied from classmates

- **Rahmat Restaurant** and **Kafe Mahallah Aminah** — copied from classmate
  2414517
