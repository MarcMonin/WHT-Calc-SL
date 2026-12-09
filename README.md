# WHT Calculator for Sierra Leone

A tiny phone app that works out Sierra Leone withholding tax (WHT). The WHT rate is **6.5%** by default and can be changed. A Goods and Services Tax (GST) can be added for invoices that carry one.

The screen always shows **Total**, **WHT** and **Net**. Type the amount you know in **Total** or in **Net**; the other fields fill in as you type, and the one you did not type in is marked *calculated*.

- Type in **Total**: the WHT is taken from it and you get the Net.
  Example: Total 1000 → WHT (6.5%) Le 65.00, Net 935.00.
- Type in **Net**: you get the Total it comes from.
  Example: Net 935 → Total 1,000.00, WHT (6.5%) Le 65.00.

Amounts are in Leones with 2 decimals, and Total + GST − WHT always equals Net exactly. **Clear** empties everything.

### Edit rates

Tap **Edit rates** (top right) to open the rate settings, then press **Save**:

- **Withholding tax (WHT) rate**: e.g. `7` or `7.25`. A **custom** badge shows next to WHT while it is not 6.5%.
- **Add Goods and Services Tax (GST)**: tick it to add GST on top of the total. The **GST rate** field (15% by default) appears once it is ticked. A **GST** line then shows between Total and WHT. The WHT stays a percentage of the total before GST, so Net = Total + GST − WHT.
  Example with GST at 15%: Total 1000 → GST Le 150.00, WHT Le 65.00, Net 1,085.00.
- **Reset rates** puts WHT back to 6.5% and GST back to 15%. It does not turn GST on or off.

Rates above 0% and below 100%, with up to 2 decimals, are accepted. The phone remembers the settings, offline too. Saving recalculates from the amount you typed.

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
| `app/wht.js` | The calculation (WHT and GST, both directions), rounding, rate parsing and Leone formatting |
| `app/main.js` | The screen: Total and Net fields that fill each other in, errors, and the Edit rates panel |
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
