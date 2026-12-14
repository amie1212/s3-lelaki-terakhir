# CampusEats — v1.0 demo checklist (2417175)

The demo is 10 minutes on the live URL: each member shows “this is my shop,
and this is my feature”.

## Before the demo

- [ ] Firestore database created (`asia-southeast1`), rules deployed.
- [ ] Authentication: Email/Password enabled; lecturer **syarqawy@gmail.com**
      added under Firebase **Users and permissions → Viewer**.
- [ ] `npm run build` then `firebase deploy --only hosting,firestore:rules`.
- [ ] Live URL opens: `https://s3-lelaki-terakhir.web.app`.
- [ ] Admin account set (`users/{uid}.role = "admin"`), then `/seed` run to
      load `public/api/vendors.json`.
- [ ] Every member's shop is approved and has `ownerUid` set to that member's
      uid, so each `/dashboard` shows their own shop.
- [ ] Every member has a README row, a folder in `src/features/`, a rule
      comment with their matric, and a section in `AI_USAGE.md`.
- [ ] `git tag v1.0` pushed: `git push origin v1.0`.

## Queue estimator — 2417175

1. Home page: **Kafe Mahallah Faruq** card shows a wait badge (`~8 min`).
2. Open the shop: panel shows “About 8 minutes” and
   “Nobody is waiting · 8 min per order”.
3. Sign in as a student, add items and place an order.
4. Sign in as the shop's vendor → **Dashboard → Queue estimator**: the order is
   listed and `queueOpen` is synced automatically.
5. Change **Minutes per order**, press **Save**; the student's estimate updates
   live through `onSnapshot`.
6. Vendor marks the order Collected; the queue count and public estimate fall.

## Talking points

- **Screen**: `QueueBadge` (vendor card), `QueuePanel` (shop page),
  `QueueSettings` (vendor dashboard).
- **Data**: `vendors/{id}.prepMinutes`, `.queueOpen`, `.queueUpdatedAt`.
- **Rule**: only the shop's vendor (or admin) writes these fields; integers in
  range 1–60 and 0–100; `approved` and `ownerUid` cannot change.
- **Limitation**: the count refreshes while the vendor dashboard is open. A
  Cloud Function would keep it accurate with the dashboard closed, but that
  needs the Blaze plan.
