# Tasks

## 1. Calculation core (`app/wht.js`)

- [x] 1.1 Implement `parseAmount(str)` → integer cents or an error code (empty, not-a-number, not-positive, too-many-decimals, too-large), stripping commas and whitespace; verify with `node --test tests/` covering "1000", "1,500.50", "", "abc", "0", "-50", "10.555", and a value above the cap
- [x] 1.2 Implement `fromTotal(cents)` and `fromRest(cents)` using integer half-up rounding at 65/1000 and 1000/935 (design §3); verify the spec examples pass in `tests/wht.test.mjs` (1000 → 65.00/935.00, 123.45 → 8.02/115.43, rest 935 → 1000.00/65.00, rest 100 → 106.95/6.95, 2500000 → 162500.00/2337500.00)
- [x] 1.3 Add a reconciliation test that loops over many amounts (e.g. every cent from 0.01 to 100.00 plus random large values) in both directions and asserts cut + rest == total; verify `node --test tests/` passes
- [x] 1.4 Implement `formatLe(cents)` → "Le 2,500,000.00"; verify unit tests for 0.01, 1000.00, and 2,500,000.00

## 2. Calculator screen

- [x] 2.1 Create `app/index.html` with the rate label "6.5%", a text input with `inputmode="decimal"`, "From total" and "From rest" buttons, an error area, and a results panel (direction label, total, cut, rest), loading `wht.js` and `main.js` as classic deferred scripts; verify by opening the file in a browser that all elements render
- [x] 2.2 Implement `app/main.js`: on either button, validate and show a friendly error message (clearing results) or render all three formatted values plus the direction label, with Enter in the field triggering "From total"; verify manually with each spec scenario in `specs/wht-calculation/spec.md`
- [x] 2.3 Write `app/styles.css` (mobile-first, system font, buttons ≥ 48 px, follows the system dark mode); verify in Chrome DevTools at 360 px width that there is no horizontal scroll and everything is visible

## 3. Install and offline

- [x] 3.1 Add `app/manifest.webmanifest` (name/short_name "WHT Calc", `display: standalone`, `start_url: "./"`, theme colour) and the 192, 512, and maskable 512 PNG icons; verify that Chrome DevTools > Application > Manifest shows no errors and the app is installable
- [x] 3.2 Add `app/sw.js` that pre-caches all app files under a versioned cache, serves cache-first, and deletes old caches on activate, and register it from `index.html`; verify that DevTools "Offline" mode still loads the page and calculates after one online visit
- [x] 3.3 Check total weight: sum the sizes of all files in `app/`; verify it is ≤ 100 KB and that the DevTools Network tab shows no third-party requests

## 4. Sharing and docs

- [ ] 4.1 Add `.github/workflows/pages.yml` that deploys `app/` to GitHub Pages on push to `main`; verify the YAML lints and that the workflow run succeeds once the repo is on GitHub with Pages set to "GitHub Actions" (needs the user to push and enable Pages)
- [x] 4.2 Update `README.md`: what the app does, the 6.5% rate, how to share the link, how to install on Android, how to run tests (`node --test tests/`), and how to change the rate (constant plus cache version bump); verify the test command runs as written

## 5. End-to-end check

- [ ] 5.1 On a real Android phone: open the Pages link, install to the home screen, launch it, run both buttons, switch to airplane mode, relaunch, and calculate again; verify every `app-delivery` scenario holds

## Workflow follow-up

- Archive the change once the end-to-end check passes.
