# CampusEats — BICS 3301 group project

One app, many shops: every member brings the shop they built in Weeks 1–8 and
adds one feature of their own. The app is React + Vite with Firebase Auth and
Cloud Firestore.

## Group members

Section 3 · **s3-lelaki-terakhir**

| Matric | Name | Role | Shop | Feature |
| --- | --- | --- | --- | --- |
| 2417175 | Abdullah Najmi bin Najib | Setup lead | Kafe Mahallah Faruq | 3 · Queue estimator |
| 2412833 | Muhammad Arfan bin Abu Razim | Member | McDonald's | 10 · Promotions |
| 2416229 | Mikhaiel | Member | Woodfire | 9 · Favourites |
| 2417045 | Irfan | Member | Hot Bird | 7 · Ratings and reviews |
| 2418497 | Ahmad Fawwaz | Member | Nasi Ayam Gepuk T20 |11. Order chat |

## What each member did

- **2417175 — Abdullah Najmi bin Najib (setup lead).** Set up the group repo,
  Firebase project, auth and role system, then built the **queue estimator**
  (feature 3): a live "About X minutes" wait on each vendor card and shop page.
  **Shop:** *Kafe Mahallah Faruq*, Mahallah Faruq Block B, 7:00 am–10:00 pm —
  9 items across Rice, Noodles, Drinks and Snacks.

- **2412833 — Muhammad Arfan bin Abu Razim.** Built **promotions**
  (feature 10): vendors create promo codes (3–20 chars, 1–50% off), students
  apply them at checkout for a live-validated discount, with a promo manager on
  the vendor dashboard. **Shop:** *McDonald's*, Taman Melati, 7:00 am–11:00 pm —
  9 items.

- **2416229 — Mikhaiel.** Built **favourites** (feature 9): students save menu
  items with a heart, then reorder from `/favourites` with live price and
  availability checks before anything is added to the cart. **Shop:** *Woodfire*,
  Student Mall Level 1, 9:00 am–10:00 pm — 8 items.

- **2417045 — Irfan.** Owns the **ratings and reviews** feature (feature 7).
  **Shop:** *Hot Bird*, The Exchange TRX, 10:00 am–10:00 pm — 9 items.

- **2418497 — Ahmad Fawwaz.** Built **order chat**: a conversation between the
  student and the shop attached to each order, on both the student's orders page
  and the vendor dashboard. **Shop:** *Nasi Ayam Gepuk T20*, Mahallah Ali
  Cafeteria, 11:00 am–10:00 pm — 8 items.

## What is built (up to the Firebase milestone)

- Email/password and Google sign-in, protected and role-based routes.
- Roles — `student`, `vendor`, `admin` — in `users/{uid}.role`, enforced by both
  the UI and `firestore.rules`.
- Shops and menus stored in Firestore, read live with `onSnapshot`.
- Orders: one order per shop, live status (Received → Preparing → Ready →
  Collected), cancel while Received.
- Vendor dashboard: open/closed, incoming orders, menu manager, promo manager.
- Admin page: approve shop applications, which also promotes the owner to
  `vendor` in the same batch.
- Features: queue estimator (2417175), promotions (2412833), favourites
  (2416229), ratings and reviews (2417045), order chat (2418497).


## Offline behaviour (v1.1)

| What | Handled by | Strategy / behaviour | Owner |
|---|---|---|---|
| App shell (HTML, JS, CSS, icons) | Precache | Precache | Setup lead (2417175) |
| Page URLs (/vendor/:id, /orders) | navigateFallback | index.html | Setup lead (2417175) |
| /__/auth/ (Google sign-in) | Denylist | Network only | Setup lead (2417175) |
| Menu photos | menu-images | CacheFirst | Setup lead (2417175) |
| Firestore data | Firestore cache | Cached reads, queued writes | Setup lead (2417175) |
| Queue estimator tips (`/data/queue.json`) | queue-data | StaleWhileRevalidate | 2417175 |
| Queue estimator screen (`QueuePanel` & `QueueSettings`) | Firestore cache | Saved copy shown, cooking-time & queue updates queued (`Waiting to send`) | 2417175 |
| Ratings tags | ratings-data | StaleWhileRevalidate | 2417045 |
| Ratings screen | Firestore cache | Saved copy, reviews queued | 2417045 |
| Favourites categories | favourites-data | StaleWhileRevalidate | 2416229 |
| Favourites screen | Firestore cache | Saved copy, saves/removals queued, reorder needs network | 2416229 |
| Order chat quick replies (`/data/order-chat.json`) | order-chat-data | StaleWhileRevalidate | 2418497 |
| Order chat screen | Firestore cache | Saved messages shown, new messages queued (`Waiting to send`) | 2418497 |
| Promotions tips (`/data/promos.json`) | promos-data | StaleWhileRevalidate | 2412833 |
| Promotions screen (`PromosPage` & `PromoManager`) | Firestore cache | Saved promos shown, vendor promo writes queued (`Waiting to send`) | 2412833 |
<!-- Each member adds 2 rows: their route, and their screen. -->

## The five shops

| Shop | Vendor id | Location | Hours |
| --- | --- | --- | --- |
| Kafe Mahallah Faruq | `2417175-kafe-faruq` | Mahallah Faruq, Block B | 7:00 am – 10:00 pm |
| McDonald's | `2412833-mcdonalds` | Taman Melati, 53100 KL | 7:00 am – 11:00 pm |
| Woodfire | `2416229-woodfire` | Student Mall, Level 1 | 9:00 am – 10:00 pm |
| Hot Bird | `2417045-hot-bird` | The Exchange TRX | 10:00 am – 10:00 pm |
| Nasi Ayam Gepuk T20 | `2418497-gepuk-t20` | Mahallah Ali Cafeteria | 11:00 am – 10:00 pm |

Shop and menu data lives in `public/api/vendors.json`, keyed by matric so the
five shops never clash. Seed it into Firestore from `/seed` while signed in as
an admin.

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
   "You do not own a shop yet".

## Deploying the live URL

`firebase.json` is set up for Firestore rules plus Hosting (`dist`, with an SPA
rewrite so `/vendor/:id` works on refresh).

```bash
firebase login
npm run build
firebase deploy --only hosting,firestore:rules
```

The live URL is `https://s3-lelaki-terakhir.web.app`. Deploying is **manual** —
nothing auto-deploys on push or merge. If Hosting has never been set up in this
project, open Firebase console → **Hosting → Get started** once first.

## Contributing (group workflow)

1. `git pull origin main`, then branch: `git checkout -b shop-<matric>` or
   `feature-<name>`.
2. Add your shop as **data** (vendor + menu), not a second app.
3. Put your feature in `src/features/<name>/` and start every file with the
   feature name and your matric.
4. Commit as yourself with your matric: `[2417175] Queue: add estimator`.
5. Push the branch and open a pull request targeting `main` — never push
   directly to `main`, and a groupmate reviews before it is merged.
