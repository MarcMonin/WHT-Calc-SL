# Tasks

## 1. Calculation core (`app/wht.js`)

- [x] 1.1 Add `DEFAULT_GST_BP = 1500` to the exported API and verify that `require('../app/wht.js').DEFAULT_GST_BP === 1500` in a test
- [x] 1.2 Extend `fromTotal(totalCents, whtBp, gstBp = 0)` to return `{ total, tax, gst, rest }` (gst rounded half up, rest = total − tax − gst). Verify that the existing `fromTotal` tests still pass with `gst: 0` added to the expected objects, and that new tests cover 1000 → 65 / 150 / 785 and 123.45 → 8.02 / 18.52 / 96.91 at 6.5% + 15%
- [x] 1.3 Extend `fromRest(restCents, whtBp, gstBp = 0)`: total from the combined rate, tax = round(total·wht), gst = total − rest − tax. Verify with tests: 785 → 1000 / 65 / 150, 100 → 127.39 / 8.28 / 19.11, all existing no-GST cases unchanged apart from `gst: 0`, and `result-too-large` for 800,000,000,000 at 6.5% + 15%
- [x] 1.4 Return `{ error: 'rates-too-high' }` from both functions when `whtBp + gstBp >= 10000`. Verify with tests at 9000 + 1500 and 8500 + 1500, and that 8499 + 1500 succeeds
- [x] 1.5 Add a reconciliation test that loops over a spread of amounts and rate pairs in both modes, with and without GST, asserting `tax + gst + rest === total`. Run `node --test` and verify that every test passes

## 2. Markup and styles (`app/index.html`, `app/styles.css`)

- [x] 2.1 Replace the `.buttons` block with a `<fieldset>` holding two radio ticks, "Total" (value `total`, checked) and "To pay" (value `rest`), then a GST row, then one `<button type="submit">Calculate</button>`. Verify in the browser that only one mode can be ticked and that "Total" is ticked on load
- [x] 2.2 Add the GST row mirroring the WHT rate line: a checkbox labelled "Add GST", " · ", a `.rate-chip` button `#gst-edit` (`aria-expanded` / `aria-controls="gst-form"`) holding `<span id="gst-value">15%</span>` and ✎, then a `custom` badge. The chip sits outside the label, and there is no boxed tick or separate pencil button. Add a hidden `#gst-form` editor that mirrors `#rate-form` (field, Save, Cancel, "Reset to 15%", error). Verify that tapping the GST rate opens the editor without toggling the checkbox
- [x] 2.3 Add a hidden GST row to the results `<dl>` between the WHT row and Rest, and rename the "Tax" label to "WHT". Verify that the page loads with no console errors
- [x] 2.4 Style the Total / To pay ticks (large touch targets of at least 48px, clear checked state, light and dark themes) and the full-width primary Calculate button. Give the GST row the WHT rate line's look: a plain line with a ≥24px checkbox and the shared `.rate-chip` / `.badge` styles, and remove the `.pencil` and boxed GST styles. Remove the unused `.buttons` grid and make sure the `button + button` rule does not recolour the new buttons. Verify at a 360px width in both colour schemes that the GST chip matches the WHT chip

## 3. Screen logic (`app/main.js`)

- [x] 3.1 Refactor the WHT rate editor into a reusable `makeRateEditor(...)` helper and use it for WHT. Verify that the WHT rate still opens, saves, cancels, resets, shows the custom badge, persists across reload and clears results, exactly as before
- [x] 3.2 Create the GST editor instance (storage key `gst-rate-bp`, default 1500, "Reset to 15%", custom badge, clears results on save or reset, updates the "Add GST · x%" text). Verify by saving 12.5, reloading, and seeing "Add GST · 12.5%" with the custom badge, then resetting to 15%
- [x] 3.3 Read the ticked mode on submit, pass the GST rate when GST is ticked, and show the `rates-too-high` error message ("WHT and GST together must be under 100%."). Verify that Enter in the amount field calculates, and that Total and To pay give the spec example results with and without GST
- [x] 3.4 Add a shared `render(result, mode, gstOn)` that sets the direction text ("Calculated from the total" / "Calculated from the amount to pay"), the WHT (x%) label, the GST (y%) row visibility and value, and stores `lastCalc = { cents, mode }`. Verify that the GST row appears only when ticked
- [x] 3.5 Hide the result and clear `lastCalc` when the mode tick changes. Verify that switching from Total to To pay hides a shown result until Calculate is pressed
- [x] 3.6 On a GST checkbox change, persist `gst-on`. If a result is shown, re-run it from `lastCalc` (not the field text) and show the error instead if the rates are too high. Verify the spec scenarios: add or remove GST on a shown Le 1,000 result, a To pay result keeps its rest, an edited field is ignored, no result appears when none was shown, and the GST state is restored after a reload

## 4. Release and docs

- [x] 4.1 Bump `CACHE` in `app/sw.js` to `wht-calc-v3`. Verify that after a reload over http the new cache exists and the old one is deleted (DevTools → Application → Cache Storage)
- [x] 4.2 Update `README.md`: describe the Total / To pay ticks with the Calculate button, the "Add GST" tick and its rate chip (tap **15% ✎** to change it, like the WHT rate; default 15%, combined 21.5% example), the WHT/GST labels in results, and the GST default in the "Change the default rate" section. Verify that the README examples match the app's output
- [x] 4.3 End-to-end check: serve `app/` locally and walk through every scenario in both delta specs on a phone-sized viewport, including offline after the first load. Run `node --test` once more and verify that it passes
