# MorseLingo — release guide (website, Android APK/AAB, iOS)

MorseLingo is a **static site with no build step** (plain HTML/CSS/JS), so the
same files power the PC website, an installable PWA, an Android app (TWA or
Capacitor) and an iOS app (Capacitor). This guide covers everything needed to
publish. The bits only you can do are marked **(you)** — store accounts,
signing keys and payment-provider keys can't be created from this repo.

## 1. Website for PC (and everywhere)

Any static host works, or the bundled zero-dependency server:

```bash
HOST=0.0.0.0 PORT=4173 node server.js   # behind a reverse proxy in production
```

- Serve over **HTTPS** — required for PWA install prompts and stores.
- Example (Caddy): `morselingo.example.com { reverse_proxy localhost:4173 }`
- Alternatively drop the folder on Netlify/Vercel/Cloudflare Pages/GitHub Pages.
- Routes are hash-based (`#/learn`, …), so no SPA rewrite rules are needed.

## 2. Android — APK / AAB for Google Play

**Option A — TWA from the live PWA (fastest):**
1. Run https://www.pwabuilder.com on your HTTPS site and download the Android package.
2. Sign it with **your** keystore (PWABuilder can generate one) → upload the `.aab`.
3. **(you)** Google Play account: US$25 one-time.
4. Verify the app is “asset-linked” (full-screen, no browser chrome): host
   `docs/assetlinks.example.json` at `https://YOUR-DOMAIN/.well-known/assetlinks.json`
   with your keystore's SHA-256 fingerprint filled in.

**Option B — Capacitor (this repo):**
```bash
npm install
npm run cap:android        # generates android/
npm run android:open       # Android Studio → sign → Build APK/AAB
npm run android:apk        # debug APK from the CLI
```

## 3. iOS — App Store app

iOS apps must be built on a **Mac with Xcode**:

```bash
npm install
npm run cap:ios            # generates ios/
npm run ios:open           # Xcode → set your signing team → Archive → App Store Connect
```

- **(you)** Apple Developer Program: US$99/year.
- Shortcut: the PWA also installs from Safari (“Add to Home Screen”) with no
  store review — fine for personal use, but the App Store build is the
  “proper” public release.

## 4. Super — £5/month billing

The paywall, 7-day trial, checkout screens, cancel-at-period-end and expiry
are fully wired in-app (`openSuperModal`, `openSuperCheckout`, `M.activateSuper`
in `core.js`), but checkout is a **demo** — no real money moves until you
connect a billing provider. Recommended: **RevenueCat** (one SDK for iOS +
Android + web)

1. **(you)** Create a RevenueCat account; add a £5.00/month product in App
   Store Connect and Google Play Console, attach both to an entitlement
   named `super`.
2. Install the SDK (`@revenuecat/purchases-js` on web, Capacitor plugin on
   native) and replace the demo card form with the provider's purchase sheet.
3. On successful purchase/restore call `M.activateSuper('monthly')` (already
   exists); on trial start call `M.activateSuper('trial')`. Renewals/cancels
   arrive via RevenueCat's renewal state — map `isActive` back to
   `shop.super` / `shop.superUntil` and save.
4. Alternative: Stripe Checkout on a small backend + webhook that flips
   `shop.super` server-side. Either way, validate receipts server-side for a
   production launch.

## 5. Before you submit (checklist)

- [ ] HTTPS live site passes PWA installability (Chrome DevTools → Application).
- [ ] `.well-known/assetlinks.json` hosted with your real fingerprint (Android TWA).
- [ ] Privacy policy URL hosted (stores require it). MorseLingo stores progress
      only in `localStorage` on-device; the demo build collects no accounts or
      payment data. Write a short policy reflecting your final billing setup.
- [ ] Store listings: name “MorseLingo”, screenshots (use the app at
      1280×800 / phone sizes), short description from `README.md`.
- [ ] Content-rating questionnaires in Play Console / App Store Connect.
- [ ] Test the signed build on a real phone: audio unlock, tap key, dark mode,
      Super expiry, restore purchase.
