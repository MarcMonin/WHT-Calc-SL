# Tasks

## 1. Rate-aware calculation (`app/wht.js`)

- [x] 1.1 Replace `RATE_PER_MILLE` with `DEFAULT_RATE_BP = 650` and make `fromTotal(cents, bp)` / `fromRest(cents, bp)` use basis points (design §1); update `tests/wht.test.mjs` so the existing 6.5% examples pass with `650`, add the 7.25% total → 72.50 and 7% rest 930 → 1000.00 cases, and run the reconciliation loop at several rates (1, 650, 725, 5000, 9999 bp); verify `node --test` passes
- [x] 1.2 Add the overflow check to `fromRest`, returning `{ error: 'result-too-large' }` when the total would exceed `MAX_CENTS` (design §2); verify a test with 9999 bp and 99999999999999 cents returns the error, and that the 6.5% maximum rest boundary behaves as described
- [x] 1.3 Add `parseRate(str)` and `formatRate(bp)` (design §3); verify unit tests for "7", "7.25", "7.5%", " 6.5 " (accepted) and "", "abc", "0", "100", "-3", "7.125" (rejected with the right error code), and for formatting 650 → "6.5%", 700 → "7%", 725 → "7.25%", 1 → "0.01%"

## 2. Rate editor on the screen

- [x] 2.1 In `app/index.html`, replace the static rate with a rate button plus a "custom" badge, and add the hidden `#rate-form` (field, Save, Cancel, Reset to 6.5%, error line) under the header (design §4); verify in Chrome that on load only "6.5% ✎" is visible and no rate field shows
- [x] 2.2 In `app/main.js`, load the rate from `localStorage` with validation and fallback, wire open/Save/Cancel/Reset, show errors from `parseRate`, update the badge, hide results on save or reset, and pass the current bp to the calculations (design §4–6); verify each scenario in the "Change the tax rate", "Rate validation", "Reset to default rate", "Custom rate is indicated" and "Changing the rate clears results" requirements in headless Chrome
- [x] 2.3 Label the tax row "Tax (<rate>)" and map the `result-too-large` error to a message; verify that 2,500,000 at 6.5% shows "Tax (6.5%) Le 162,500.00" and that 99.99% with 999999999999.99 on "Add Tax to total" shows the too-large error
- [x] 2.4 Verify persistence: save 7%, reload the page and confirm "7%" with the badge is still shown and used; reset, reload and confirm 6.5%; then confirm the app still works with storage blocked (wrap the calls and test by stubbing `localStorage` to throw)
- [x] 2.5 Style the rate chip, badge and editor in `app/styles.css` (touch targets ≥ 48 px in the editor, follows dark mode); verify at 360 px width with the editor open that there is no horizontal scroll

## 3. Wording, docs and release

- [x] 3.1 Confirm the button and label renames already in the working tree ("Calculate tax from total", "Add Tax to total", "Tax", the result direction labels, and `tax` instead of `cut` in code and tests) match the spec; verify `grep -rnw cut app tests` finds nothing
- [x] 3.2 Update the `## Purpose` of `openspec/specs/wht-calculation/spec.md` to describe the default 6.5% rate with an optional custom rate, using "tax" rather than "cut"; verify `openspec validate --specs` passes
- [x] 3.3 Update `README.md`: how to change the rate in the app (tap the rate) and how to reset it, and reword "Change the rate" in code as changing the default (`DEFAULT_RATE_BP`); verify the README's examples match the app's output
- [x] 3.4 Bump `CACHE` in `app/sw.js` above the deployed version and check that the app is still under 100 KB in total; verify by summing the file sizes in `app/`

## Workflow follow-up

- Commit and push so GitHub Pages redeploys, then check on the phone that the installed app updates and the rate editor works.
- Archive the change once verified.
