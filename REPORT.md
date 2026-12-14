# Group Project: Individual Report — 2417175

BICS 3301 · Individual · 2–3 pages

| Matric No. | Section | Group name | Role | Feature (folder) |
| --- | --- | --- | --- | --- |
| 2417175 | 3 | _fill in_ | Setup lead | 3 · Queue estimator (`src/features/queue/`) |

| Group repository URL (tags v1.0, v1.1) | Live URL |
| --- | --- |
| https://github.com/amie1212/s3-lelaki-terakhir | _fill in after `firebase deploy` (`s3-lelaki-terakhir.web.app`)_ |

## 1. My shop

**Kafe Mahallah Faruq** (vendor id `2417175-kafe-faruq`) — Mahallah Faruq,
Block B, open 7:00 am–10:00 pm. Nine items in four categories (Rice, Noodles,
Drinks, Snacks), every id prefixed with `2417175-` so five group shops never
clash. I manage it from my own vendor account: dashboard → open/closed,
incoming orders, menu manager.

![Figure 1 — My shop in the vendor dashboard](#) _replace with a screenshot of
`/dashboard` while signed in as the shop's vendor._

## 2. My feature: routes, components and state

**Problem.** Students walk to a shop, see a long line and leave, or wait without
knowing when their food will be ready. The queue estimator shows the wait before
they order: “About 24 minutes” on the card, and a panel on the shop page saying
how many orders are ahead and how long one order takes.

**User steps.**

1. Open `/` — each shop card shows a queue badge (`~8 min` when nobody is
   waiting; `~24 min` at three orders × 8 minutes).
2. Open `/vendor/2417175-kafe-faruq` — the full estimate appears above the menu.
3. Add items and check out; the shop's dashboard shows the order in its queue.
4. The vendor marks it Preparing → Ready → Collected; the count drops and the
   public estimate falls with it.

**Routes and components.**

```
/                        public    HomePage → VendorCard → QueueBadge
/vendor/:id              public    VendorPage → QueuePanel → useQueueEstimate
/dashboard               vendor    RoleRoute(role=vendor) → DashboardPage → QueueSettings
/cart, /orders           student   ProtectedRoute (signed in)
/admin                   admin     RoleRoute(role=admin)
```

`QueueBadge` and `QueuePanel` are presentational; all numbers come from
`useQueueEstimate(vendor)`. The only local state in the feature is in
`QueueSettings`: the minutes input, the save message and the error message —
because they are form state that only that component reads. The cart lives in
`CartContext` because the header badge, the cart page and checkout all need it;
the queue does **not** go in Context because every shop has its own estimate and
the data already arrives live from Firestore.

![Figure 2a — the shop page with the queue panel](#)
![Figure 2b — routes and components diagram](#)

## 3. Data, CRUD and rule

**Path:** `vendors/{vendorId}` (no new collection).

| Field | Type | Meaning |
| --- | --- | --- |
| `prepMinutes` | int 1–60 | minutes one order takes this shop |
| `queueOpen` | int 0–100 | orders the shop has not finished |
| `queueUpdatedAt` | timestamp | last vendor sync (shown as “Synced 14:05”) |

**Privacy.** `queueOpen` is a count, never a list: students must not see other
students' names or orders. Only the shop's vendor can read its orders
(`vendorOwnerUid`), which is why the vendor dashboard copies just the count onto
the shop document. Firestore rules block everyone else from reading `orders`.

| Firestore function | CRUD | What my feature uses it for |
| --- | --- | --- |
| `setDoc` / `addDoc` | Create | not used — the shop document already exists; the seed writes defaults |
| `onSnapshot` | Read | live shop document (students) and live orders (vendor dashboard) |
| `updateDoc` | Update | vendor saves `prepMinutes`, and syncs `queueOpen` + `queueUpdatedAt` |
| `deleteDoc` | Delete | not used — the estimate is a setting, not a record to delete |

Nothing is deleted: the queue count is a status, and keeping `queueUpdatedAt`
means a stale count can be recognised instead of silently trusted.

**The rule** (`firestore.rules`):

```
function queueFieldsValid() {
  let changed = request.resource.data.diff(resource.data).affectedKeys();
  return (!changed.hasAny(['prepMinutes'])
      || (request.resource.data.prepMinutes is int
          && request.resource.data.prepMinutes >= 1
          && request.resource.data.prepMinutes <= 60))
    && (!changed.hasAny(['queueOpen'])
      || (request.resource.data.queueOpen is int
          && request.resource.data.queueOpen >= 0
          && request.resource.data.queueOpen <= 100));
}

allow update: if isAdmin() || (signedIn() && resource.data.ownerUid == request.auth.uid
  && request.resource.data.approved == resource.data.approved
  && request.resource.data.ownerUid == resource.data.ownerUid
  && queueFieldsValid());
```

Line by line:

- `isAdmin()` — an admin may always fix a shop; `isAdmin()` reads
  `users/{uid}.role` through `get()`, so the role cannot be faked by the client.
- `signedIn()` — anonymous users cannot write anything.
- `resource.data.ownerUid` — the **stored** document; `request.resource.data` is
  the document **after** the write. Comparing them proves the writer owns the
  shop now, not just in the request.
- `approved == approved` — a vendor cannot approve their own shop.
- `ownerUid == ownerUid` — a vendor cannot hand the shop to another account.
- `queueFieldsValid()` — `diff().affectedKeys()` is the set of fields this write
  actually changes, so a normal `open/closed` toggle is not forced to resend the
  queue fields. Each changed field is type-checked (`is int`) and range-checked;
  a string, a float, `-3` or `500` is denied.
- `serverTimestamp()` on `queueUpdatedAt` is allowed; the rules do not need to
  validate it because it can only be a server timestamp.

![Figure 3 — Rules Playground: allowed update (own shop) and denied update
(someone else's shop)](#)

## 4. Offline

_Not built yet — this is the Weeks 11–12 milestone (manifest, service worker,
Workbox route). The group app currently stops at the Firebase milestone, so
this section stays blank until then. The planned design is: app shell precached,
`/api/vendors.json` Network First, Firestore reads served from its own cache,
and the queue estimate shown with a “last known” label when offline._

## 5. Key code explained

**a) Listening hook.** `QueueSettings` uses the project's `useSubscription`
hook, which subscribes, hands back the data, and unsubscribes:

```js
export function useSubscription(subscribe, deps, initial = null) {
  const [data, setData] = useState(initial)
  const [loading, setLoading] = useState(true)
  const depsKey = JSON.stringify(deps)
  useEffect(() => {
    const args = JSON.parse(depsKey)
    if (args.some((arg) => arg == null)) return
    const unsubscribe = subscribe(...args,
      (value) => { setData(value); setLoading(false) },
      (err) => { setError(err.message); setLoading(false) })
    return unsubscribe
  }, [subscribe, depsKey])
  return { data, loading, error }
}
```

`JSON.stringify(deps)` makes the dependency a primitive string, so the effect
re-subscribes only when the real arguments change (here `ownerUid`), not on
every render. `return unsubscribe` is what stops the old `onSnapshot` listener
when the dashboard unmounts or the user changes — without it Firestore keeps
sending updates to a dead component. If `ownerUid` is `null` (auth still
loading), it waits instead of subscribing to the wrong data.

**b) The queue list.** The vendor sees who is waiting, keyed by document id:

```jsx
{activeOrders.map((order) => (
  <li key={order.id} className="cart-line">
    <span className="cart-name">{order.studentName}</span>
    <span className="tag">{order.status}</span>
    <span className="muted">pickup {order.pickupTime}</span>
  </li>
))}
```

`key={order.id}` lets React match each row to its Firestore document when one is
marked Collected and disappears; an index key would make the remaining rows
re-render with the wrong identity. The list is derived with `filter` first, so
the count written to `queueOpen` and the rows on screen can never disagree.

## 6. Problems, AI use and reflection

**Problem.** `main` had been merged and committed **with the conflict markers
still in the files** (`<<<<<<< HEAD` in `App.jsx`, `firebase.js`,
`AuthProvider.jsx`, `Header.jsx`, `HomePage.jsx`, `authErrors.js`), so the app
could not compile at all. I resolved each file by keeping the newer version —
the one with the profile/role subscription, `RoleRoute` and `getFirestore` — and
deleted every marker, then proved the fix with `npm run lint` and
`npm run build` before adding the feature.

**AI use.** I used AI for the initial scaffold and, this week, for the merge
repair and the queue feature. It first added PWA files (manifest, service
worker, icons) that are Weeks 11–12 work; I removed them because this milestone
stops at Firebase. It also treated the merge markers as code at first; I made it
resolve them and prove the build first. Details are in `AI_USAGE.md`.

**Next improvement.** The count only updates while the vendor dashboard is open,
because a client cannot safely count orders it is not allowed to read. A Cloud
Function on order create/update would keep `queueOpen` accurate with the
dashboard closed — but that needs the Blaze plan, so it is out of scope here.

## 7. My code and pull requests

- Feature folder: `src/features/queue/` — `queue.js`, `useQueueEstimate.js`,
  `QueueBadge.jsx`, `QueuePanel.jsx`, `QueueSettings.jsx`; every file starts
  with `// Feature: queue estimator · 2417175` and `// Owner: 2417175`.
- Integration: `src/components/VendorCard.jsx`, `src/pages/VendorPage.jsx`,
  `src/pages/DashboardPage.jsx`, `src/services/vendors.js`,
  `firestore.rules`, `public/api/vendors.json`, `README.md`.
- Branch: `feature-2417175-queue`; commits start with my matric, e.g.
  `[2417175] v1.0: owner-only queue rules…`.
- Merged pull request: https://github.com/amie1212/s3-lelaki-terakhir/pull/1
  (branch `feature-2417175-queue`, commit `[2417175] docs: add v1.0 demo checklist`).
- Pull requests I reviewed: _link one groupmate's PR when it is opened._

## 8. Setup lead only: setup, deploys and PWA

- Group repo `amie1212/s3-lelaki-terakhir` and Firebase project
  `s3-lelaki-terakhir` (Spark plan) were set up this week.
- `.firebaserc` and `firebase.json` are on `main`, with `firestore.rules`
  (no public `if true` reads) and Hosting with an SPA rewrite.
- `firestore.rules` was tightened: menus are readable for approved shops only;
  the queue fields can only be written by the shop's vendor (or an admin).
- Tag `v1.0` pushed to GitHub; branch `feature-2417175-queue` pushed for review.
- PWA (manifest, service worker, `v1.1`) is the Weeks 11–12 work and is **not
  built yet** — that section stays for the next milestone.
- Pending before the live URL works: enable Firestore + Auth in the console,
  add the lecturer as Viewer, deploy Hosting, seed, and assign shop owners.
