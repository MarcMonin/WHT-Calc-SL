# Tasks

## 1. Calculation core

- [ ] 1.1 In `app/wht.js`, replace `fromTotal(B, w)` / `fromRest` with `fromTotal(B, w, g)` and `fromNet(N, w, g)` returning `{ total, gst, wht, net }` or `{ error: 'result-too-large' }`, with the exact-total search from design §1 and `DEFAULT_GST_BP = 1500` exported; verify `node --test` runs (tests updated in 1.2)
- [ ] 1.2 Update `tests/wht.test.mjs`: keep every existing number with `g = 0`; add GST cases (1000 → 150 / 65 / 1,085; 123.45 → 18.52 / 8.02 / 133.95; net 1085 → 1,000; net 100 → 92.17 / 13.83 / 6.00), the overflow cases from both directions, a reconciliation loop with and without GST, a check that taxes are never negative, and a check that `fromNet(N, w, 0)` equals the old `fromRest` total over a range; verify `node --test` passes

## 2. Fixed fields and live calculation

- [ ] 2.1 Rework `app/index.html`: hint line, Total input, hidden GST line, WHT line, Net input, per-field error lines, Clear button; remove the two buttons and the direction label; verify the page loads with Total, WHT, Net visible and no GST line
- [ ] 2.2 In `app/main.js`, implement live calculation with a `source` field (design §3): fill the other fields on every `input`, mark the calculated input, error under the typed field, empty means blank without error, Clear resets and focuses Total, Enter does nothing; verify in headless Chrome the "Enter the total", "Enter the net", "Live calculation" and "Invalid input" scenarios
- [ ] 2.3 Style the new layout in `app/styles.css` (calculated tag and muted background, read-only lines, Clear button ≥ 48 px, inputs ≥ 48 px) in light and dark; verify no horizontal scroll at 360 px with GST on and the largest amounts

## 3. Edit rates panel and GST

- [ ] 3.1 Replace the rate chip with an "Edit rates" button and extend the rate editor into the Edit rates panel (design §4): "Withholding tax (WHT) rate" field, "Add Goods and Services Tax (GST)" tick, "Goods and Services Tax (GST) rate" field shown only while ticked, per-field errors, "Reset rates" (WHT 6.5%, GST 15%, tick unchanged), Cancel discards edits; verify the "Change the tax rate", "Turn GST on or off", "GST rate validation" and "Reset" scenarios in headless Chrome
- [ ] 3.2 Store and load `wht-gst-on` / `wht-gst-bp` next to `wht-rate-bp`, validating on load and dropping defaults; verify reopen keeps GST on at 18%, corrupt values fall back to off / 15%, and blocked storage raises no exception
- [ ] 3.3 Label the lines "WHT (6.5%)" / "GST (15%)" with the "custom" badge next to the WHT label, use only the short names WHT / GST on the main screen, and recalculate from the source field on save, reset and toggle; verify the "Recalculate on save", "GST label" and "Custom rate is indicated" scenarios

## 4. Release

- [ ] 4.1 Bump `VERSION` in `app/sw.js` to `wht-calc-v3`; verify an already-installed copy picks up the new screen and both apps work offline
- [ ] 4.2 Update `README.md` (how to use the fields, Edit rates, the GST option, new labels, the shared-settings note for `dev`) and check every example number in it against the app
- [ ] 4.3 Run `node --test`, the full headless Chrome check at 360 px in light and dark, and confirm the app stays well under 100 KB with no third-party requests

## Workflow follow-up

- Push to `dev`, check https://marcmonin.github.io/WHT-Calc-SL/dev/ on the phone, then merge `dev` into `main`.
- Archive the change.
