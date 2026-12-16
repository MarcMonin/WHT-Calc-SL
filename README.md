# WHT Calculator for Sierra Leone

A tiny phone app that works out Sierra Leone withholding tax (WHT), and GST if needed. WHT is **6.5%** and GST **15%** by default, and both can be changed when needed.

Type an amount, tick what it is, then press **Calculate** (or Enter):

- **Total**: tax is taken from the amount. You get the tax and the rest.
  Example: Le 1,000.00 → WHT Le 65.00, rest Le 935.00.
- **To pay**: the amount is what should be left after tax. You get the tax and the total it is taken from.
  Example: Le 935.00 → total Le 1,000.00, WHT Le 65.00.

Switching between **Total** and **To pay** clears the result until you press **Calculate** again.

Amounts are shown in Leones with 2 decimals, and the taxes plus the rest always equal the total exactly.

### Add GST

Tick **Add GST** to include GST. GST is 15% of the total and is taken out together with WHT, so 21.5% in all at the default rates.
Example with **Total** ticked: Le 1,000.00 → WHT (6.5%) Le 65.00, GST (15%) Le 150.00, rest Le 785.00.

- Ticking or unticking GST updates the result on screen straight away, using the amount that was calculated.
- To change the GST rate, tap the rate next to the tick (**15% ✎**), just like the WHT rate below. Its editor has **Reset to 15%**.
- The phone remembers whether GST is ticked and any custom GST rate.
- WHT and GST together must stay under 100%.

### Edit rates

Tap **Edit rates** (top right) to open the rate settings, then press **Save**:

- The phone remembers the rate, offline too, and a **custom** badge shows while it is not 6.5%. The result shows the rate used, e.g. **WHT (7%)**.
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

A plain web app (PWA) with no dependencies and no build step, about 35 KB in total:

| File | What it does |
|---|---|
| `app/wht.js` | The calculation, rounding, rate parsing and Leone formatting |
| `app/main.js` | The screen: reads the amount and ticks, shows errors and results, and the WHT and GST rate editors |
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

Each deploy publishes both branches together, and the tests of both must pass. Both versions run on the same site, so rates and the GST setting saved in one also apply in the other.

## Change the default rates

Users can already set their own rates in the app. To change the **defaults** (used until someone changes them, and what **Reset rates** goes back to):

1. In `app/wht.js`, change `DEFAULT_RATE_BP` (WHT) or `DEFAULT_GST_BP` (GST). They are in hundredths of a percent, so 650 means 6.5%.
2. Update the "6.5%" / "15%" texts shown on first load in `app/index.html` (the **WHT (6.5%)** and **GST (15%)** labels) and the expected values in `tests/wht.test.mjs`.
3. In `app/sw.js`, bump `VERSION` (e.g. `wht-calc-v3` → `wht-calc-v4`) so phones replace their offline copy.

Phones that saved a custom rate keep it until the user resets it.
