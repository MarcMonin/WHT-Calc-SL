# WHT Calculator for Sierra Leone

A tiny phone app that works out Sierra Leone withholding tax (WHT). The rate is **6.5%** by default and can be changed when needed.

Type an amount, then press:

- **Calculate tax from total**: tax is taken from the amount. You get the tax and the rest.
  Example: Le 1,000.00 → tax Le 65.00, rest Le 935.00.
- **Add Tax to total**: the amount is what should be left after tax. You get the tax and the total it is taken from.
  Example: Le 935.00 → total Le 1,000.00, tax Le 65.00.

Amounts are shown in Leones with 2 decimals, and the tax plus the rest always equals the total exactly.

### Use a different rate

Tap the rate under the title (**6.5% ✎**), type the new rate (e.g. `7` or `7.25`) and press **Save**. Rates above 0% and below 100%, with up to 2 decimals, are accepted.

- The phone remembers the rate, offline too, and a **custom** badge shows while it is not 6.5%. The result shows the rate used, e.g. **Tax (7%)**.
- To go back, tap the rate and press **Reset to 6.5%**.
- Saving or resetting the rate clears the current result, so calculate again afterwards.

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

A plain web app (PWA) with no dependencies and no build step, about 30 KB in total:

| File | What it does |
|---|---|
| `app/wht.js` | The calculation, rounding, rate parsing and Leone formatting |
| `app/main.js` | The screen: reads the amount, shows errors and results, and the rate editor |
| `app/index.html`, `app/styles.css` | Page and layout |
| `app/sw.js` | Offline support (caches the app on the phone) |
| `app/manifest.webmanifest`, `app/icons/` | Name and icons for installing |

Money is handled as whole cents, so there are no rounding errors. Cents are rounded half up.

## Run the tests

Needs Node.js 18 or newer:

```sh
node --test
```

To try the app locally, serve the `app` folder (for example `python -m http.server --directory app`) and open http://localhost:8000.

## Branches and test version

- **`dev`**: work in progress. Every push publishes it at https://marcmonin.github.io/WHT-Calc-SL/dev/ (installs as **WHT Calc dev**).
- **`main`**: the real app. Merge `dev` into `main` (pull request) to publish it at https://marcmonin.github.io/WHT-Calc-SL/.

Each deploy publishes both branches together, and the tests of both must pass. Both versions run on the same site, so a custom rate saved in one also shows in the other.

## Change the default rate

Users can already set their own rate in the app. To change the **default** (the rate used until someone changes it, and the one "Reset" goes back to):

1. In `app/wht.js`, change `DEFAULT_RATE_BP`. It is in hundredths of a percent, so 650 means 6.5%.
2. Update the "6.5%" texts in `app/index.html` (the rate shown on first load and the **Reset to 6.5%** button) and the expected values in `tests/wht.test.mjs`.
3. In `app/sw.js`, bump `VERSION` (e.g. `wht-calc-v2` → `wht-calc-v3`) so phones replace their offline copy.

Phones that saved a custom rate keep it until the user resets it.
