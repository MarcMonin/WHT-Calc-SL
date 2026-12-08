# Proposal

## Why

The calculator only works at the 6.5% withholding tax rate. Some payments use a different rate, and the rate could change in law, so users need a way to calculate at another percentage. 6.5% stays the normal case, so changing the rate must not get in the way of people who never need it. Separately, the buttons and result label have been renamed in the code ("Calculate tax from total", "Add Tax to total", "Tax"), but the specs still say "From total", "From rest" and "cut".

## What Changes

- **BREAKING (spec):** the rate is no longer fixed. The "Fixed WHT rate" requirement is replaced. 6.5% stays the default, and the user can set a custom rate.
- The rate shown under the title becomes a small control. Tapping it opens an inline editor with a rate field, **Save**, and **Reset to 6.5%**. Nothing else changes on the main screen.
- A custom rate is remembered on the device across launches until the user changes it or resets it. When a custom rate is active, the screen says so.
- Rate input: a percentage greater than 0 and less than 100, with at most 2 decimal places (e.g. `7`, `7.25`). An optional `%` is accepted. Invalid rates show an error and leave the current rate unchanged.
- Both calculations use the current rate, and the results say which rate was used (e.g. "Tax (7%)").
- With a high custom rate, "Add Tax to total" can produce a total above the largest supported amount. That case shows a "too large" error instead of a result.
- Changing the rate clears any shown result, so a result never shows next to a rate it wasn't calculated with.
- Spec wording now matches the app: the buttons are "Calculate tax from total" and "Add Tax to total", and "cut" becomes "tax".

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `wht-calculation`: the fixed-rate requirement becomes default plus custom rate (editing, validation, persistence, reset). The two calculation requirements are renamed and generalised from 6.5% to the current rate. The results and display requirements use "tax" and show the rate used. Adds the result-too-large error. The capability's Purpose is updated, since it says "fixed 6.5%" and "cut".

## Impact

- `app/wht.js`: rate becomes a parameter (in basis points); adds rate parsing and formatting.
- `app/main.js`, `app/index.html`, `app/styles.css`: rate control and inline editor, the rate shown in results, and persistence through browser storage.
- `app/sw.js`: cache version bump so installed apps update.
- `tests/wht.test.mjs`: tests for the rate parameter, rate parsing and overflow.
- `README.md`: how to change the rate in the app. "Change the rate" in code now means changing the default.
- No new dependencies and no network use. `app-delivery` is unaffected; the stored rate works offline.
