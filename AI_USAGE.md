# AI usage log

Using AI never costs marks; a vague or missing log does. Add a new section every
week, before you tag. Did not use AI? Write "None" under Tool(s).

## Week 1

Tool(s): Antigravity (Gemini 3.8 Flash)

What I asked for: Assist in setting up the project repository according to the
Week 1 lab guide, cleaning the Vite starter boilerplate, configuring the starter
CSS, and building the initial CampusEats components.

What I kept, changed or rejected, and why: Kept the clean component separation
(Header, VendorCard, MenuItemCard, Footer) and JSX formatting with semantic
classes and ternary operators for dynamic display.

One thing the AI got wrong and how I fixed it: `App.jsx` still attempted to
import deleted assets from the initial Vite template; removed the unused imports
and replaced them with clean JSX.

## Week 2

Tool(s): Antigravity (Gemini 3.8 Flash)

What I asked for: Assist in making CampusEats data-driven following Part C of
the Week 1+2 checklist (vendors data, props, lists with `.map()`, switching
vendors with state, and cart badge updates with `onAdd`).

What I kept, changed or rejected, and why: Kept the immutable state update
pattern `setCart((prev) => [...prev, item])` instead of mutating arrays
directly, and kept passing the `onAdd` callback from `App` through `MenuList` to
`MenuItemCard`. Used actual Mahallah Faruq and Mahallah Aminah stall data.

One thing the AI got wrong and how I fixed it: `MenuItemCard`'s button `onClick`
initially needed an inline arrow function `() => onAdd(item)` to prevent
premature execution during render; verified it properly fires only upon click.

## Week 3

Tool(s): Antigravity (Gemini 3.8 Flash)

What I asked for: Implement asynchronous menu fetching using `fetch()` and
`AbortController`, create a dedicated `CartPage` with item quantity
modification/removal, build the `CheckoutForm` with multi-field validation
(name, Mahallah, pickup time), and create the daily special banner with a live
countdown timer.

What I kept, changed or rejected, and why: Kept the custom validation function
returning an errors object, the cleanup function aborting pending network
requests on unmount, and the dynamic time calculation for the countdown timer to
10:00 PM.

One thing the AI got wrong and how I fixed it: The initial checkout form did not
validate pickup time boundaries against operational hours (07:00 to 22:00);
added range comparison checks in the validate function.

## Week 4

Tool(s): Antigravity (Gemini 3.8 Flash)

What I asked for: Assist with Week 4 implementation: extract custom hooks
(`useLocalStorage`, `useVendors`, `useCart`), set up `CartContext` and
`CartProvider` for cart and orders state persistence, set up React Router routes
(`/`, `/vendor/:id`, `/cart`, `/orders`, `*`), `Layout` with `Outlet`, `NavLink`
with active state, `useNavigate` after order placement, and implement personal
feature 5 (showing today's specials on the home page linking to vendor pages
with countdown).

What I kept, changed or rejected, and why: Kept the extracted custom hooks with
JSON try/catch resilience, clean context consumption with `useCart()` without
prop drilling, the nested route `Layout` structure with `Outlet`, and direct URL
deep-linking support for vendors, cart, and orders.

One thing the AI got wrong and how I fixed it: In `useVendors`, calling `setState`
synchronously inside the effect body triggered an ESLint
`react-hooks/set-state-in-effect` error; resolved it by initializing state
cleanly and performing state updates inside `reload()` and the async promise
resolution handlers.

## Week 5 — sharing shops for M1

Tool(s): Antigravity (Gemini 3.8 Flash)

What I asked for: Explain how to collaborate with classmates on the repo, check
the M1 report template for the rules on sharing shops, remove the example
classmate vendors, and add two classmate shops to my vendor list.

What I kept, changed or rejected, and why: Kept the explanation that M1 is
individual, so only vendor data is shared and not code; my shop stays first in
`vendors.json` and copied shops are credited in `README.md`. Kept the removal of
the example vendors (2415666, 2410233), the new `CONTRIBUTING.md`, the Credits
section in `README.md`, and the two copied shops appended after my shop in
`public/api/vendors.json`.

One thing the AI got wrong and how I fixed it: The first credit line in
`README.md` named only the classmate's matric number, but the template requires
the shops to be credited properly; I added the classmate's name and repository
link myself.

## Week 8 — 2417175: group project setup and my feature

Tool(s): DeepSeek Harness (AI coding agent)

What I asked for: Read the group briefing PDF, repair a `main` branch that had
been committed with unresolved merge-conflict markers, add the queue-estimator
feature (screen, Firestore data, security rule, vendor controls), keep every
shop as data, and update the group README, rules and my AI log.

What I kept, changed or rejected, and why: Kept the existing Weeks 5–7 structure
(AuthProvider with profile subscription, role routes, `onSnapshot` services,
batch writes, `firestore.rules`) because it matched the lab pattern. Kept the
queue state on the shop document instead of a new collection so the read rule
does not change. Kept only *my* shop and feature. Rejected the PWA/service
worker and offline caching the AI first added: that is Weeks 11–12 work, and I
removed those files so this milestone stops at Firebase.

One thing the AI got wrong and how I fixed it: The AI initially treated the
committed `<<<<<<< HEAD` markers as if they were code and started building on a
repo that could not compile. I made it resolve all six conflicted files first
and prove it with `npm run lint` and `npm run build` before adding anything. It
also overstepped scope with the PWA work, which I deleted.

## Week 10 — 2417175: v1.0 status fixes

Tool(s): DeepSeek Harness (AI coding agent)

What I asked for (2417175): Read the group status guide and make the 13 December
checks pass — real security rules, Firebase config files, my matric in the
feature headers, rule comments, AI log and commit messages — and prepare the
v1.0 tag.

What I kept, changed or rejected, and why: Removed the menu
`allow read: if true` and replaced it with an approved-shop check, keeping the
shop page readable without signing in. Added `.firebaserc` + `firebase.json`
(Firestore rules and Hosting with an SPA rewrite) so `firebase deploy` works from
the repo. Kept the queue feature otherwise unchanged, apart from the header
comment that now carries my matric.

One thing the AI got wrong and how I fixed it: It had left the menu
subcollection readable by anyone; the status guide flagged it, so I replaced it
with `approved == true` and explained why in a comment.

## Week 11 — 2416229: favourites feature

Tool(s): Google gemini

What I asked for (2416229): I ask how to build Feature 9 (Favourites) with specific description on how i want it to be and ask it to guide me step by step to build Firestore persistence, security rules and a
`/favourites` reorder page.

What I kept, changed or rejected, and why: I kept the feature isolated in
`src/features/favourites/` with a real-time onSnapshot hook which is
`useFavourites.js` that returns its unsubscribe callback on cleanup.I also kept a protected `/favourites` page for one-tap reordering. 

One thing the AI got wrong and how I fixed it: Reordering from saved favourites
could eventually fail the checkout if a shop's ownerUid have changed after the item was saved so I added `toCartItem()` for it to look up the live vendor's ownerUid first from `useVendors()` before adding the item to the cart for checkout.

## Week 11 — 2417175: pre-demo code-review fixes

Tool(s): DeepSeek Harness (AI coding agent)

What I asked for (2417175): Review the merged Favourites feature and the rest of
`main` for bugs before the demo, and fix the high/medium findings: stale
favourite data on reorder, removed shops, queue count overwritten while orders
load, weak order rules, sold-out specials and the sign-up name race.

What I kept, changed or rejected, and why: Kept 2416229 as the owner of
`src/features/favourites/` and kept its files/headers; reorder now waits for the
vendors to load, blocks missing/closed shops, fetches the live menu document
with `getDoc`, blocks sold-out/deleted items, and takes the name and price from
the live item. The queue sync skips while the orders listener is loading.
`useSpecials` hides unavailable items. Order rules now require a positive total
and a non-empty items list on create, and only the four known statuses on a
vendor update. Sign-up skips the auth-state profile write while registration is
in flight. I did not deploy the rules — the Setup lead does that after merge.

One thing the AI got wrong and how I fixed it: My first reorder fix only checked
the vendor list and still used the saved favourite's price and `available`
field. A review found that it could add a sold-out, deleted or repriced item, so
I changed it to fetch the live menu document first and use that data.

## Week 11 — 2412833: Shop Data and Promotions Feature

**Tool(s):** Antigravity (Gemini)

**What I asked for (2412833):** I asked for step-by-step guidance on adding my McDonald's shop data, developing Feature 10 (Promotions), applying discounts during checkout, and setting up Firestore security rules for promotions.

**What I kept, changed or rejected, and why:** I kept all promotion-related files inside `src/features/promos/` to keep the code organised. I used the `usePromos` hook to retrieve real-time promotion data, `PromoList` to display promotions, `PromoManager` for vendors to manage promotions, and `PromosPage` and `PromoInput` for students to view and apply promotions. I created each file and made each commit myself in small steps to better understand the code.

**One thing the AI got wrong and how I fixed it:** When creating the `.env.local` file using PowerShell, the file was saved with an extra hidden character (UTF-8 BOM) before the Firebase API key. This caused an `auth/invalid-api-key` error when starting the app. I fixed it by saving the file as UTF-8 without BOM and restarting the development server using `npm run dev`.

## Week 11 — 2417045: Cleanup and Ratings Feature Implementation

- Tool(s): Google Gemini

- What I asked for: Previously on my personal CampusEats project, I have the special feature fields for some menu items (which is `special` and `specialEndsAt`) and I also have a `photoUrl` field for all items. Since it's different from the rest of my teammates, I removed them all, and I asked Gemini to do it for me to save my time. I also asked Gemini to give me a rough idea of how I can implement my selected feature which is the Ratings and Reviews.

- What I kept, changed or rejected, and why: I kept the final version of my shop's menu items' details since it did successfully remove the special feature fields and `photoUrl` as I requested. I actually rejected the whole response for the Ratings and Reviews idea since it's version is overcomplicated and over-engineered to some extent. It uses popup windows, with lots of rules to implement, both in `firestore.rules` and also the implementation of the feature, and not to mention that the addition in ![CSS][css] `index.css` is too much (800+ lines of codes).

- One thing the AI got wrong and how I fixed it: Like I mentioned earlier, Gemini overcomplicated the first concept and so I asked it to remove everything. Somehow, instead of clearing them, it created 7 empty 0-byte files instead, so I had to delete the leftover empty files myself. I made sure everything's normal again by running `npm run lint` and `npm run build`, which helps ensure everything stayed clean again.

## Week 11 — 2418497: shop data and order chat feature

- Tool(s): Claude 

- What I asked for (2418497): 
When i tried run the project, it shows error. So i asked for possible ways to fix them. I asked the AI to help me explain and guide me step by step to create feature 11 which is the chatbox where student and vendors can chat via the orders. Then,  I added my Nasi Ayam Gepuk T20 shop by myself. I asked the AI also for guiding me to perform the firestore rules, how to check if what ive done is correct or not.

- What I kept, changed or rejected, and why: I kept the feature chatbox in its own folder, src/features/order-chat/. It has several files that plays their own functions such as useOrderChat.js for hook. I added a Chat button for student and vendors order's page. I I kept the security rule as it was. Only the order's studentUid or vendorOwnerUid can read or send messages. The text message only up to 500 and it is cannot be deleted. The one change I made was where the rule goes. I move the block of messages at the bottom of the order. So my part is easy to find. 

- One thing the AI got wrong and how I fixed it: When the Rules Playground denied my rule, the AI first guessed that i had type the error ID or path location. I deleted the duplicate lines and check that my block was the only thing added. After that, the Playground allowed the order's student and denied a random UID.

## Week 12 — 2417175: v1.1 PWA setup and queue estimator offline caching

Tool(s): OpenBot (Samad planner and Samsuri coding agent)

What I asked for (2417175): Plan the v1.1 PWA foundation (`pwa-setup`) and the
Queue estimator offline caching route (`pwa-2417175`), including Workbox runtime
caching for `/data/queue.json`, Firestore persistent cache, offline banners,
non-blocking offline writes, and README offline documentation.

What I kept, changed or rejected, and why: Kept two separate stacked branches
(`pwa-setup` targeting `main` with all 5 member comment slots in
`vite.config.js`, and `pwa-2417175` targeting `pwa-setup`) so Part A and Part B
review cleanly. Chose Option A (`StaleWhileRevalidate`, `cacheName: 'queue-data'`)
for fixed wait-time tips in `public/data/queue.json`. Kept Firestore writes
non-awaiting when offline so `CartPage` and `QueueSettings` never hang.

One thing the AI got wrong and how I fixed it: The course starter
`setup-lead/vite.config.js` only included 4 member comment slots instead of 5
for our 5-person group, and `CartPage` / `QueueSettings` awaited Firestore
writes which would stall offline; the plan added the 5th slot, skipped live
`getDoc` checks offline in `placeOrders`, and removed `await` on offline writes.

## Week 13 - 2417045: Ratings PWA caching and offline support

Tool(s): Google Antigravity

What I asked for: For this update (PWA v1.1), I mostly just followed Part B of the guide (![PDF][pdf] `GP_PWA_v1.1_Guide.pdf`) on my own since the guide already uses ratings as the example throughout. I only used Gemini for small suggestions, like where do I place the quick review tags in ![React][react] `VendorReviews.jsx`, double-checking my ![JS][js] `vite.config.js` slot, and asking why `npm run build` gave a missing `vite-plugin-pwa` error before I realised I hadn't run `npm install` after pulling `main`.

What I kept, changed or rejected, and why: I stuck closely to the guide for the main setup (Option A with ![JSON][json] `public/data/ratings.json`, `StaleWhileRevalidate` cached under `ratings-data`, and `includeMetadataChanges: true` in ![JS][js] `ratings.js`). From Antigravity's suggestions, I kept a couple of small things like the `cancelled` flag in ![JS][js] `useRatingTags.js` and keeping `writeError` in `VendorReviews` so a rejected offline write still shows an error after reconnecting. I skipped the extra UI tweaks it suggested because I wanted to keep the code simple and stick to what Part B actually needs.

One thing the AI got wrong and how I fixed it: At first, Gemini missed that my old `?? 0` fallback when sorting reviews by `createdAt` in ![JS][js] `ratings.js` doesn't work well offline. Since a queued review has no server timestamp yet, it would drop to the bottom of the list instead of appearing at the top. After checking how it behaved in `npm run preview`, I changed the fallback to `Date.now()` and made sure the submit handler doesn't `await` the Firestore write, so the queued review appears right away with the `Waiting to send` note.

## Week 13 — 2416229: Favourites PWA caching and offline support

- Tool(s): Google Antigravity

- What I asked for: I asked Antigravity to review Guide pdf files in conjunction with our repository and explain the required actions for Part B of v1.1. I also ask to provide step-by-step instructions for implementing the Favourites caching flow and offline features by following the examples in the guide, so that I could code them and apply the changes as I needed it to be.

- What I kept, changed or rejected, and why: I have followed a guide from Antigravity, and applied Option A (public/data/favourites.json, useFavouritesCategories.js under favourites-data and cache using StaleWhileRevalidate from vite.config.js) and included the { includeMetadataChanges: true } in favourites.js for fromCache and pending. I did ensure Firestore writes were non blocking so that toggles can work quickly offline with useOnlineStatus() to disable Reorder while offline but allow Reorder when users have access to menus. I did check out cache for favorites-data, waiting to send and others in npm run preview. I took Figure B1.4 screenshot.

- One thing the AI got wrong and how I fixed it: The step-by-step guide omitted a step of reinstalling dependencies once pwa-setup was integrated. Which means that the first attempt to run npm run build wouldn't work due to vite-plugin-pwa being missing from local node_modules. To fix it I ran npm install and restored package-lock.json in order to keep the Pull Request tidy. Another thing worth noting is how the guide's example had ?? 0 as the default value for savedAt sorting when implementing the favourites.js file, whereas I made it so that newly saved favourites would appear as a result of being sorted by Date.now(), which means that the offline favourites will appear first in the list, instead of having to wait for an actual timestamp from the server.


[css]: https://cdn.simpleicons.org/css?size=16
[react]: https://cdn.simpleicons.org/react?size=16
[js]: https://cdn.simpleicons.org/javascript?size=16
[pdf]: https://api.iconify.design/material-icon-theme/pdf.svg?height=16
[json]: https://api.iconify.design/material-icon-theme/json.svg?height=16

## Week 13 — 2418497: Order chat PWA caching and offline support

- Tool(s): Claude

- What I asked for (2418497): I asked Claude to  guide me step by step for my order chat part.I asked ai to explain to me why we do this and that to get clear on what im doing according to the guide. I also asked it to check my files after each step and to check the setup pull request before I continued. I did the branch, commit and push by myself.

- What I kept, changed or rejected, and why: I kept Option A from the guide, which is `public/data/order-chat.json` with `StaleWhileRevalidate` and the cache name `order-chat-data`, because the quick replies are fixed text that rarely change. The student and the vendor get different quick replies. I also kept the "Saved copy from your last visit." and "Waiting to send" notes, and sending a message without `await`, so the chat does not get stuck when offline. I rejected the suggestion to merge the queue estimator part by myself, because it is my friend's work and i need him to check first before i merge it.

- One thing the AI got wrong and how I fixed it: Before the setup pull request was merged, Claude told me to create my branch from `pwa-setup`. I did not follow that. I waited until it was merged, then created `pwa-2418497` from the latest `main`. This was better because `pwa-setup` later also had the queue estimator work, which would have been mixed into my pull request.

## Week 13 — 2412833: Promotions PWA caching and offline support
- Tool(s): Antigravity (Gemini)
- What I asked for (2412833): Step-by-step guidance to add Workbox caching and offline support for Feature 10 (Promotions) in PWA v1.1, following the group's vite.config.js setup and offline design.
- What I kept, changed or rejected, and why: Kept public/data/promos.json and used usePromoTips.js to fetch the data. Used StaleWhileRevalidate (cacheName: 'promos-data') in vite.config.js to load saved data while checking for updates. Added { includeMetadataChanges: true } in promos.js to display the Saved copy from your last visit. and Waiting to send badges. Removed await from Firestore writes in PromoManager.jsx so vendors could see their changes immediately while offline.
- One thing the AI got wrong and how I fixed it: After pulling main and running npm install, I noticed that package-lock.json was marked as modified in git status. I restored it before committing to make sure my PR only included changes related to the Promotions PWA feature.