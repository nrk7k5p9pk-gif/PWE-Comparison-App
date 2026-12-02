# SolarCheck Algarve: handover for the next developer or AI

This file explains the project so that another AI assistant (ChatGPT, Cursor, Copilot, Gemini …) or a human developer can take it over and continue. Read it first. Then read the documents listed in section 2.

Status: **v0.12.0, 2 Dec 2026.** About 270 automated tests pass, and lint, format and build are clean.

---

## 1. What the app is

**SolarCheck Algarve** helps homeowners and farmers in the **Algarve (Portugal)** compare offers for solar PV systems (with or without a battery) **fairly**. Two offers like 17,000 € and 14,800 € are not comparable as they stand, because they differ in:

- VAT included or not
- system size and battery
- brands and warranties
- scope of work

The app normalises all of this, calculates the economics for the user's own household and points out warning signs.

- **Two audiences:** laypeople get a traffic-light score and a plain-language verdict. Experts switch on "Expert mode" and see every assumption and formula, all editable.
- **Real data only:**
  - The app shows **publicly published prices** from installers (the "Installer prices" tab).
  - Users add **offers they received themselves**.
  - There are no invented example offers.
- **Private by design:**
  - No backend, no accounts, no tracking.
  - All data stays on the device (IndexedDB and localStorage).
  - Data only leaves the device through the user's own JSON export.
- **Languages:** English (default), German (informal "du"), Portuguese (formal address). Every UI text is translated. Nothing is hard-coded.
- **Platforms:**
  - It is an installable **PWA** that works offline.
  - It is iPad-first (sidebar layout), with a tab bar on phones.
  - **Android first:** a Capacitor wrapper in `android/` is built by GitHub Actions into a Play-ready AAB and a test APK (`docs/ANDROID-VEROEFFENTLICHEN.md`). Native iOS follows later (section 9).

---

## 2. Documents to read (in this order)

| File                               | What it contains                                                                                                                                                                                                                                                                     | Language |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| `CLAUDE.md`                        | **The binding project brief.** Goals, features, design system, motion rules, iPad rules, working rules and phases. Written for Claude Code, but it applies to any AI. Section 8 lists the working rules.                                                                             | German   |
| `docs/fachwissen-algarve.md`       | **Domain knowledge with sources.** Covers VAT (23 % since 1 Jul 2025), registration (DGEG, comunicação prévia), feed-in, subsidies, yields, price corridors, Algarve specifics, installers, published prices (§14) and agriculture (§15). **All numbers in the app come from here.** | German   |
| `docs/MARKTPREISE-BEARBEITEN.md`   | How a non-programmer edits the installer prices in the GitHub web editor.                                                                                                                                                                                                            | German   |
| `docs/ANLEITUNG-UND-PROMPTS.md`    | The original setup guide and phase prompts, including the monthly "update market prices" prompt and the sideloading/PWA guides.                                                                                                                                                      | German   |
| `docs/RECHTLICHES.md`              | Legal pages: which operator details are missing, how to fill `src/data/betreiber.json`, launch checklist (incl. a trademark conflict with the name).                                                                                                                                 | German   |
| `docs/ANDROID-VEROEFFENTLICHEN.md` | Android release: Play account, upload key via GitHub secrets, building the AAB/APK, Play Console steps. Store texts and images are in `store/`.                                                                                                                                      | German   |
| `CHANGELOG.md`                     | What changed in each version.                                                                                                                                                                                                                                                        | German   |

A modern AI can read the German documents directly. **Do not translate or rename German field names in `src/data/marktpreise.json`.** Non-programmers edit that file by hand.

---

## 3. Run it

```bash
nvm use            # Node 22 (see .nvmrc, engines: >= 22.13)
npm ci
npm run dev        # local dev server
npm test           # Vitest, all calculations and critical screens
npm run lint       # ESLint
npm run format:check
npm run build      # tsc -b && vite build -> dist/
npm run brand      # regenerate icons/splash images from src/brand/
```

Every pull request is checked by `.github/workflows/pages.yml` (lint, format, tests, build). A push to `main` also publishes the app to GitHub Pages. **A failing test blocks publishing.** Bad price data is caught the same way.

---

## 4. Tech stack

- React 19, TypeScript (strict), Vite 8
- Tailwind CSS v4. Design tokens live in `src/index.css`.
- `motion` (Motion for React, formerly Framer Motion) for page transitions, springs and layout animations
- Recharts for charts
- Zustand for state, persisted to IndexedDB through `idb-keyval`
- i18next / react-i18next
- `vite-plugin-pwa` for offline use, the manifest, and auto-update (`src/main.tsx`)
- Vitest and React Testing Library
- ESLint and Prettier
- The self-hosted font Bricolage Grotesque (`@fontsource-variable`). There are no third-party font or CDN requests.

---

## 5. Code map

```
src/
  engine/       Pure calculation functions with no UI. Each file has a *.test.ts.
                assumptions.ts  all default numbers, with source comments
                                (`// TODO: Quelle prüfen` = source still to verify)
                vat.ts, system.ts, production.ts, selfConsumption.ts, economics.ts,
                analyzeOffer.ts, redFlags.ts, scoring.ts, compare.ts, consumption.ts
  data/         types.ts (HouseholdProfile, Offer …), defaults.ts, evaluate.ts
                (evaluateOffer = engine + profile + settings),
                installers.ts (10 Algarve installers), components.ts (brand tiers),
                knowledge.ts (help topics), marktpreise.json + marketOffers.ts
                (published prices, parsed and validated), backup.ts (JSON export/import),
                attachments.ts (photos/PDFs in IndexedDB), demoOffers.ts (test fixtures only)
  store/        data.ts (profile, offers, compare selection, calc overrides; IndexedDB key
                "solarcheck-data"), settings.ts (language, theme, reduce motion, expert mode;
                localStorage "solarcheck-settings"), idbStorage.ts
  features/     home/ (start page with live sun arc "SkyHero"), profile/, offers/ (installer
                prices, own offers, one short form, drafts), compare/ (table, cards, charts,
                verdict, printable report), more/ (hub for household, knowledge, settings,
                legal), knowledge/, settings/ (expert page, data section), legal/ (legal notice,
                privacy, terms, licences)
  components/   AppShell (sidebar/tab bar, page transitions), Page (PageHeader, Card, Narrow),
                Button, Form fields, SegmentedControl, Switch, ScoreRing, Metric, icons …
  brand/        Logo geometry, app icon, intro animation (single source for all brand assets)
  lib/          motion tokens, formatting, colours, contrast checks, sun position
  i18n/         en.json, de.json, pt.json (+ test that all keys exist in all languages)
  app/          Hash routing and navigation
```

**Navigation** has only four items: Home, Offers, Compare, More. The customer asked for the app to be as simple as possible. Keep it that way: essentials first, everything else expandable.

**Routes** use hash routing so that they work on static hosting and offline:

| Route                | Screen                                                 |
| -------------------- | ------------------------------------------------------ |
| `#/`                 | Home                                                   |
| `#/profile`          | Household                                              |
| `#/offers`           | Installer prices (also reachable as `#/offers/market`) |
| `#/offers/mine`      | Own offers                                             |
| `#/offers/new`       | New offer (one short form, details expandable)         |
| `#/offers/<id>`      | Offer details                                          |
| `#/offers/<id>/edit` | Edit offer                                             |
| `#/compare`          | Comparison                                             |
| `#/compare/report`   | Printable report                                       |
| `#/knowledge`        | Knowledge and help topics                              |
| `#/settings`         | Settings (including expert mode and data backup)       |
| `#/more`             | More: household, knowledge, settings, legal            |
| `#/legal/<page>`     | `imprint`, `privacy`, `terms`, `licenses`              |

---

## 6. Key domain logic (short version)

- **Gross price:** everything is converted to a price including VAT (default 23 %). Offers that don't say whether VAT is included are flagged.
- **Production:** kWp × specific yield × orientation and shading factors.
- **Self-consumption model:** kept deliberately simple and transparent (CLAUDE.md §4.3).
  - Direct use = `min(production × simultaneity, consumption × daytime share)`.
  - Battery use = `min(usable kWh × efficiency × cycles/year, surplus, night consumption)`.
  - The rest is fed into the grid.
- **Economics over 25 years:** savings, feed-in income, payback period, profit after 20 and 25 years, and LCOE. The model includes degradation, price increases, maintenance and inverter replacement.
- **Score from 0 to 100:** weighted categories for price/performance, economics, components, warranties, scope and household fit. The weights can be changed in expert mode.
- **Red flags** (`engine/redFlags.ts`):
  - VAT not stated
  - price per kWp outside the market corridor
  - claimed yield that is unrealistic
  - battery oversized for the household
  - down payment above 30 %
  - DGEG registration or meter not included
  - short warranties
  - coastal site without a salt-mist certificate
  - offer expired
- **Installer prices** (`src/data/marktpreise.json`):
  - The file holds only prices the installer published itself, each with a source, a date, the price basis (cash, 60 instalments, or "from") and the VAT status.
  - Each entry is validated with readable German error messages.
  - A broken entry fails the test "enthält keine Fehler", which blocks publishing.
  - Users tap "Compare" to add a package to the comparison. It gets the fixed id `market-<package-id>`.
  - Installers without published prices are listed under "Price on request".

**Rule: never invent numbers.** Every value must come from `docs/fachwissen-algarve.md` with a source. If a value is missing, mark it as an assumption and add `// TODO: Quelle prüfen`.

---

## 7. Design rules (summary of CLAUDE.md §5)

- **Look:** calm, premium and Apple-like.
- **Brand colours** ("Algarve"):
  - Atlantic navy `#0a1f38` for brand surfaces
  - sun `#ffb347` for the accent and primary buttons
  - `#a8460c` for accent text
  - sea `#1f5f9a` as the second data colour
  - coral `#e8455a`, used sparingly
- **Dark mode:** "Atlantic at night".
- **Type:** headings in Bricolage Grotesque (the `headline` class). Body text and numbers use the system font with tabular numerals.
- **Reuse the existing building blocks** before creating new ones: `PageHeader`, `Card`, `Narrow`, `Button`, form fields, `SegmentedControl`, `Switch` and the icons in `icons.tsx`.
- **Layout by window width:**
  - below 700 px: phone layout with a tab bar
  - from 700 px: iPad layout, a fixed frame in which only the content scrolls
  - above 1100 px: fixed sidebar
- The app must work in Split View and Stage Manager.
- **Motion:**
  - Animate only `transform` and `opacity`.
  - Take tokens from `src/lib/motion.ts`.
  - Respect `prefers-reduced-motion` and the in-app "Reduce animations" switch.
- **Accessibility:**
  - WCAG AA contrast.
  - Touch targets of at least 44 px.
  - Labels for screen readers.
- **Before merging UI changes,** take screenshots at 1180×820, 820×1180, 500 px and 393 px wide, in light and dark mode.

---

## 8. Putting it on your own website

The app is a static site (the `dist/` folder) and needs no server code. **The recommended setup is a subdomain** such as `https://solar.your-site.pt`, linked from your main website with a button ("Compare solar offers"). This gives the app full screen space, offline mode, "Add to Home Screen" and its own icon. Embedding the app in an `<iframe>` works too, but it loses most of that and is not recommended.

### Option A: GitHub Pages with your own subdomain (no extra cost)

1. Transfer the repository to your own GitHub account. The current owner does this in **Settings → General → Danger Zone → Transfer ownership**, and you accept the email. The old `github.io` address stops working after the transfer.
2. In the repo, open **Settings → Secrets and variables → Actions → Variables** and add the variable **`BASE_PATH`** with the value **`/`**. Without it, the app is built for `/PWE-Comparison-App/`.
3. In **Settings → Pages**, enter your custom domain (for example `solar.your-site.pt`) and enable HTTPS.
4. At your domain registrar, add a **CNAME** record from `solar` to `<your-github-user>.github.io`.
5. Push to `main`, or re-run the workflow. The app is then live under your domain.

### Option B: another host (Netlify, Cloudflare Pages, your web host)

- Build command: `npm ci && npm run build`. Output folder: `dist`.
- Set the environment variable `BASE_PATH=/` for a subdomain. Use `BASE_PATH=/solar/` if the app lives in a sub-folder of your site.
- Netlify and Cloudflare Pages can deploy from a private repository on their free plans.

The visible app name ("SolarCheck Algarve") and the icons are set in `vite.config.ts` (PWA manifest), in `src/brand/` and in the i18n files.

---

## 9. Open work and ideas

| Priority | Item                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| High     | **Fill in the operator details** in `src/data/betreiber.json` (see `docs/RECHTLICHES.md`). Publishing under your own domain is blocked until they are complete. Have a Portuguese lawyer review the legal pages.                                                                                                                                                                                        |
| High     | **Check the app name.** "SOLARCHECK" is already a registered trademark of Phoenix Contact (classes 9, 37, 42, incl. PV installation services). Verify in the EUIPO/INPI registers and rename if needed before launch.                                                                                                                                                                                   |
| High     | **Merge pending pull requests** before continuing, so that `main` contains everything.                                                                                                                                                                                                                                                                                                                  |
| High     | **Update installer prices monthly.** Follow the prompt in `docs/ANLEITUNG-UND-PROMPTS.md` or edit `src/data/marktpreise.json` by hand. Add more installers whenever they publish prices or price lists. Only three publish prices today (Goldenergy, EDP, SotySolar).                                                                                                                                   |
| High     | **Verify assumptions** marked `// TODO: Quelle prüfen` in `src/engine/assumptions.ts`.                                                                                                                                                                                                                                                                                                                  |
| Medium   | **iOS app (phase 4 in CLAUDE.md):** Capacitor wrapper and a GitHub Actions macOS workflow that builds an unsigned `.ipa`, plus icons and splash. Publishing in the App Store needs the Apple Developer Program (99 $/year, which also covers the Mac App Store).                                                                                                                                        |
| High     | **Android release:** the build is ready (`.github/workflows/android.yml`). Still needed: a Play Console account (25 $; an organisation account with a D-U-N-S number skips the 12-tester, 14-day closed test), the upload key (`android-key.yml`), the operator details and the final app name/ID. **Windows:** the Microsoft Store is free for individuals, and a PWA can be packaged with PWABuilder. |
| Medium   | **Farm-specific features:** larger systems, solar water pumps and grant guidance. The knowledge topic "Solar for agriculture" and fachwissen §15 cover the IFAP and LEADER programmes.                                                                                                                                                                                                                  |
| Low      | The roof tilt is collected but not yet used in the yield calculation.                                                                                                                                                                                                                                                                                                                                   |
| Low      | Phase 5 polish: further device testing on real iPads and iPhones.                                                                                                                                                                                                                                                                                                                                       |

---

## 10. Working rules for whoever continues

1. Work in small steps. After each step, all tests, lint, format and build must pass.
2. The calculation logic stays pure in `src/engine/` and is always covered by tests. Use worked examples from the domain-knowledge file as test cases.
3. Never invent prices or technical values. Use sources only, as described in §6.
4. Every new UI text goes into `en.json`, `de.json` and `pt.json`. A test checks this.
5. Add no tracking, analytics, third-party fonts or CDNs, and add dependencies sparingly.
6. Add an entry to `CHANGELOG.md` and bump `version` in `package.json` with each change.
7. Users and price editors may be non-programmers. Keep the error messages in `marketOffers.ts` plain and in German.
8. If your AI tool reads `AGENTS.md` instead of `CLAUDE.md`, both files point here and to the brief.
