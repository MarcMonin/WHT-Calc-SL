# WHT Calculator for Sierra Leone

A tiny phone app that works out Sierra Leone withholding tax (WHT) at **6.5%**.

Type an amount, then press:

- **From total**: the amount is before tax. You get the cut (6.5%) and the rest.
  Example: Le 1,000.00 → cut Le 65.00, rest Le 935.00.
- **From rest**: the amount is what is left after tax. You get the cut and the original total.
  Example: Le 935.00 → total Le 1,000.00, cut Le 65.00.

Amounts are shown in Leones with 2 decimals, and the cut plus the rest always equals the total exactly.

**Open the app:** https://marcmonin.github.io/WHT-Calc-SL/

## Share it

Send the link above by WhatsApp, SMS, email or any other way. No app store or account is needed.

## Install it on Android

1. Open the link in **Chrome**.
2. Tap **Install app** when it is offered, or open the ⋮ menu and choose **Add to Home screen**.
3. A **WHT Calc** icon appears on the home screen. It opens full-screen like a normal app.

After the first visit the app works **offline**. It updates itself the next time it is opened with a connection.

The app also works if someone opens `app/index.html` straight from the files, but then it cannot be installed or used offline. Use the link for that.

## How it is built

A plain web app (PWA) with no dependencies and no build step, about 23 KB in total:

| File | What it does |
|---|---|
| `app/wht.js` | The calculation, rounding and Leone formatting |
| `app/main.js` | The screen: reads the amount, shows errors and results |
| `app/index.html`, `app/styles.css` | Page and layout |
| `app/sw.js` | Offline support (caches the app on the phone) |
| `app/manifest.webmanifest`, `app/icons/` | Name and icons for installing |

Money is handled as whole cents, so there are no rounding errors. Cents are rounded half up.

## Run the tests

Needs Node.js 18 or newer:

```sh
node --test tests/
```

To try the app locally, serve the `app` folder (for example `python -m http.server --directory app`) and open http://localhost:8000.

## Change the rate

1. In `app/wht.js`, change `RATE_PER_MILLE` (65 means 6.5%) and `RATE_PERCENT`, then update the "6.5%" text in `app/index.html` and the expected values in `tests/wht.test.mjs`.
2. In `app/sw.js`, bump `CACHE` (e.g. `wht-calc-v1` → `wht-calc-v2`) so phones replace their offline copy.

## Publishing

Every push to `main` runs the tests and publishes the `app` folder to GitHub Pages (`.github/workflows/pages.yml`).

One-time setup: in the GitHub repo go to **Settings → Pages → Source** and choose **GitHub Actions**. On a free GitHub account the repo must be public for Pages to work.
