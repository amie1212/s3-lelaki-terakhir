# CampusEats — BICS 3301 group project

One app, many shops: every member brings the shop they built in Weeks 1–8, and
adds one feature of their own. The app is React + Vite with Firebase Auth and
Cloud Firestore.

## Group members

| Matric | Shop | Feature | Folder |
| --- | --- | --- | --- |
| 2417175 | Kafe Mahallah Faruq | 3 · Queue estimator | `src/features/queue/` |

Groupmates: add one row per member, then add your shop to
`public/api/vendors.json` and your feature to `src/features/<name>/`.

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
Publish the rules after changing them:

```bash
firebase deploy --only firestore:rules
```

Demo data: open `/seed` as an admin (dev builds only) to copy
`public/api/vendors.json` into Firestore.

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
