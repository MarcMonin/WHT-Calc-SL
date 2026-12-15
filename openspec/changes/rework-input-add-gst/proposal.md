# Proposal

## Why

Today the calculator has two large buttons. Each one both chooses how the amount is read (as the total, or as what is left to pay) and runs the calculation, so users cannot see or change the choice before calculating. Many invoices also carry Sierra Leone GST (15%), which users must currently work out by hand next to WHT.

## What Changes

- **BREAKING (UI)**: The two calculate buttons ("Calculate tax from total" and "Add Tax to total") are replaced by two ticks, **Total** and **To pay**. Only one can be ticked at a time, and **Total** is ticked by default. A single **Calculate** button runs the calculation in the ticked mode.
  - **Total**: the amount is the total. Tax is taken out of it, as "Calculate tax from total" does today.
  - **To pay**: the amount is what is left to pay after tax, and the total is worked back from it, as "Add Tax to total" does today.
- Switching between **Total** and **To pay** while a result is shown hides that result until **Calculate** is pressed again.
- New **Add GST · 15% ✎** line below the input. Apart from its tick, it looks and works exactly like the WHT rate: the rate and pencil sit together in the same rounded chip, with no box around the line. Tapping the chip opens the same inline editor (Save, Cancel, "Reset to 15%"), and a custom marker shows when the rate is not 15%.
- GST is a percentage of the total and is taken out of it alongside WHT. At the default rates, 21.5% of the total is deducted (6.5% WHT plus 15% GST). For example, total Le 1,000 gives WHT Le 65, GST Le 150 and rest Le 785.
- Ticking or unticking GST while a result is shown recalculates it right away, adding or removing the GST line without pressing **Calculate**.
- The result shows a GST line labelled with its rate only when GST is ticked. WHT, GST and the rest always add up exactly to the total.
- The GST tick state and a custom GST rate are kept on the device. On first launch GST is unticked at 15%.
- When GST is ticked and WHT plus GST is 100% or more, the app shows an error instead of a result.

## Capabilities

### New Capabilities
- `gst-calculation`: the optional GST deduction. Covers the GST tick, the GST rate (default, editing, validation, remembering it, custom marker), the live add and remove in results, and the limit on the combined rate.

### Modified Capabilities
- `wht-calculation`: the two buttons become the Total / To pay ticks plus a Calculate button. Requirements for invalid input, result display, the two calculation modes, "result too large", changing the rate (the main screen now has a second rate control), and clearing results are reworded to match. Results must also reconcile when GST is included.

## Impact

- `app/index.html`: new tick controls, the Calculate button, the GST row with its rate chip and editor, and a GST line in the results.
- `app/main.js`: tick state, a single submit path, the GST rate editor (shared with the WHT editor logic), storage of GST state, and live recalculation when GST is toggled.
- `app/wht.js`: `fromTotal` and `fromRest` take an optional GST rate and return a `gst` amount. A combined-rate check is added.
- `app/styles.css`: styles for the ticks and the single button.
- `app/sw.js`: bump the cache version.
- `tests/wht.test.mjs`: GST cases.
- `README.md`: if it describes the buttons.
