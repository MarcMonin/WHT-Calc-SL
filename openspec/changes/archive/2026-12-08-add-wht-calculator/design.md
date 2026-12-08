# Design

## Context

The repo is empty apart from a README. The user wants Android only, the lightest possible app, and sharing outside any store (see proposal.md). The behaviour is set by `specs/wht-calculation` and `specs/app-delivery`.

## Goals / Non-Goals

**Goals:**
- No build step and no runtime dependencies: the files in the repo are the files that ship.
- Calculation logic isolated in one small file that can be unit-tested with Node's built-in test runner.

**Non-Goals:**
- iOS testing, history of past calculations, multiple rates, localisation, dark/light theme switching beyond following the system setting.
- A packaged APK (see Decisions).

## Decisions

### 1. Plain PWA (HTML + CSS + vanilla JS) over Flutter, React Native, or an APK
- A PWA is shared as a link, installs from Chrome with "Add to Home screen", and weighs a few KB.
- Alternatives: Flutter or React Native APKs are 5–20 MB, need "install from unknown sources", and need a toolchain to rebuild. A framework such as React adds weight and a build step for one screen with two buttons.

### 2. File layout
```
app/
  index.html            markup, links CSS/JS, manifest, registers SW
  styles.css
  wht.js                pure calculation + formatting (ES module, no DOM)
  main.js               DOM wiring: read input, validate, render results
  sw.js                 service worker: cache-first for app files
  manifest.webmanifest  name "WHT Calc", display standalone, icons, theme colour
  icons/icon-192.png, icons/icon-512.png, icons/icon-maskable-512.png
tests/
  wht.test.mjs          node:test unit tests for wht.js
.github/workflows/pages.yml  deploy app/ to GitHub Pages
```
Keeping `wht.js` free of DOM code lets the same file run in the browser and under `node --test`. Both scripts load as classic `<script defer>`, not ES modules, so the page still works when someone opens `index.html` directly from a file, where Chrome blocks modules. `wht.js` attaches a `WHT` global in the browser and sets `module.exports` when it runs under Node.

### 3. Money as integer cents
- Parse the input string directly into integer cents (`"123.45"` → `12345`) with a regex, never via `parseFloat` × 100.
- From total: `cut = round_half_up(totalCents × 65 / 1000)`, `rest = total − cut`.
- From rest: `total = round_half_up(restCents × 1000 / 935)`, `cut = total − rest`.
- Half-up rounding on integers: `(n × 2 + d) / (2 × d)` with BigInt for the numerator `n` and denominator `d`. The intermediate products (up to about 10¹⁷) exceed 2⁵³, so plain Numbers would not be exact. Results are converted back to Numbers, which is safe because every result stays below 2⁵³. Inputs are capped at Le 999,999,999,999.99, and larger inputs get a "too large" error.
- Rest and cut are derived by subtraction, which guarantees the "results add up exactly" requirement.
- Alternative rejected: floating point with `toFixed(2)`. It gives wrong half-up results (for example `1.005`).

### 4. Formatting
`Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })` on `cents / 100`, prefixed with `Le `. Dividing an integer by 100 for display only is safe at 2 decimal places.

### 5. Input field
`<input type="text" inputmode="decimal">` rather than `type="number"`: `type="number"` accepts `e`, silently drops invalid text, and differs between browsers. With a text field the raw string reaches our own validator, and `inputmode` still opens the decimal keypad. Commas typed by the user are stripped before validation.

### 6. Offline: cache-first service worker with a versioned cache
On install, `sw.js` pre-caches every app file under a cache name like `wht-calc-v1`, then serves from the cache first. Each release bumps the version constant so old caches are deleted on activate.

### 7. Hosting: GitHub Pages via an Actions workflow that publishes `app/`
It provides free HTTPS, which install and service workers require. The link is `https://<user>.github.io/WHT-Calc-SL/`, so every path in the app is relative so that it works under that sub-path. Alternatives such as Netlify or Cloudflare Pages work equally well with the same static files.

## Risks / Trade-offs

- [The service worker serves stale files after an update] → Bump the cache version on every release, and have the app call `registration.update()` on load. Users get the new version on the next launch.
- [Someone shares the files instead of the link] → The calculator still works opened from a file (classic scripts with relative paths). Install and the service worker are unavailable that way, and the README says so.
- [The 6.5% rate changes in law] → The rate is one constant in `wht.js` (`RATE_PER_MILLE = 65`). Changing it is a one-line edit plus a cache version bump.
- [The repo is not on GitHub yet] → Pushing the repo and enabling Pages (Source: GitHub Actions) are deployment tasks and need the user.

## Migration Plan

Greenfield, so there is nothing to migrate. To deploy, push to `main`, and the workflow publishes `app/` to Pages. To roll back, revert the commit, push, and bump the cache version.
