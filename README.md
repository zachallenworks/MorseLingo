# MorseLingo

A self-contained, Duolingo-style web app for learning **International Morse code** —
listen, read, build and tap real CW signals in bite-sized gamified lessons.

Meet **Dot the raven**, a sleek adult raven (tapered blue-black body, heavy hooked
beak with nasal tufts, shaggy throat hackles, layered chest feathers, long wedge
tail, perched on a branch) who talks to you:
tap Dot on the Learn path for rotating, context-aware tips, tap Dot mid-lesson for
encouragement, and watch — Dot periodically flies across the screen; tap the flyby
to chat. Every page change plays a fly-through transition: Dot flies in along a
random curved path, spreads his layered wings over the whole screen for a second,
then folds and flies out along a different random curve to reveal the next page,
with a different fun fact or joke shown on every transition.
The UI uses a raspberry-plum / slate / brass palette, **DIN Next Rounded**
as the single typeface for everything (wordmark included, white in dark mode),
perfectly circular flat
learning-path nodes, staggered/cooler transitions throughout, and a light/dark toggle
in the top bar (also in Settings), with reduced-motion support.

## Run it

```bash
node server.js
```

Then open <http://127.0.0.1:4173>. No build step and no dependencies — plain static
HTML/CSS/JS. Progress is saved in `localStorage`.

## What's inside

- **Course** — 15 units / 4 sections / 105 nodes: 4 lessons + story + treasure chest +
  unit review per unit. Stories are read, listened to, then quizzed.
- **Exercise types** — intro, choice (both directions), listen, type, build-word,
  build-pattern, match, fill-the-gap and straight-key tap practice (also Space / `.` / `-`).
- **Practice modes** — mistake review, mixed review, listening, tapping, a locked-until-
  Unit-9 speed challenge, and a free "earn a heart" drill.
- **Gamification** — hearts with regeneration and gem refills, streaks/freezes, daily
  quests + chest, monthly and friends quests, a 30-operator weekly league with promotion
  and demotion, achievements, XP goals, a shop (outfits, refills, double XP) and Super.
- **Super (£5/month)** — unlimited hearts with a 7-day free-trial paywall and demo
  checkout, cancel-at-period-end and automatic expiry. Connect RevenueCat/Stripe for
  live charging — see `docs/DEPLOYMENT.md`.
- **Release-ready** — installable PWA + Capacitor scaffolds (`capacitor.config.ts`,
  `package.json`) for Android APK/AAB and iOS builds; full publishing steps in
  `docs/DEPLOYMENT.md`.
- **Audio** — fully synthesized CW with adjustable tone pitch, character speed and
  Farnsworth effective spacing (Settings). No audio files.
- **Characters** — friends are modest, faceless abstract figures: women wear hijab with
  plain long-sleeved tops and no jewellery; everyone is drawn without facial features,
  in keeping with Islamic guidelines on imagery. Dot the raven stays a simple, friendly
  cartoon bird.

## Controls

- Mouse/touch everywhere; number keys `1–4` pick options, `Enter` checks/continues.
- Tap exercises: quick tap = dot, hold = dash, or use the Dot/Dash buttons and `Undo`.
- `Esc` closes menus and modals.

## Fonts

**DIN Next Rounded** is referenced as a licensed *system* font
(`@font-face` with `local()` sources), so it's used automatically wherever it's
installed. On systems without it, the bundled rounded Nunito (and Baloo 2 for display)
in `assets/fonts/` provides a close self-contained fallback — the app always works offline.

## Structure

| File | Purpose |
| --- | --- |
| `index.html` | App shell, PWA links, script order |
| `base.css` / `views.css` / `lesson.css` / `onboard.css` | Theme tokens, layout, lesson player, onboarding |
| `content-data.js` | Morse table, 15 units, stories |
| `content-engine.js` | Lesson/exercise builders, unlock logic |
| `core.js` | State, persistence (`localStorage`), hearts, quests, league, achievements, shop |
| `art.js` | Original raven mascot + character SVGs |
| `icons.js` | Original SVG icon set |
| `audio.js` | WebAudio CW synthesis + SFX |
| `lesson.js` | Lesson player (all exercise types, stories, grading) |
| `views.js` | Learn/leaderboard/quests/shop/profile/practice views + modals |
| `onboarding.js` | 8-step first-run flow |
| `main.js` | Routing, delegation, settings, tick loop, reminders |
| `server.js` | Zero-dependency static server on port 4173 |
| `manifest.webmanifest`, `assets/icons/` | PWA metadata and original raven app icons |

All artwork, icons and the wordmark are original. The separate `morse-academy/`
project (“Pulse”) is untouched.
