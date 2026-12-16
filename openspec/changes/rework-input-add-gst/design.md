# Design

## Context

The app is plain HTML, CSS and JS with no build step. `app/wht.js` holds pure functions (integer cents, BigInt rounding, rates in basis points) and is unit-tested by `tests/wht.test.mjs` under Node. `app/main.js` wires up the DOM. Today it has one WHT rate editor, kept in `localStorage` under `wht-rate-bp`, and a form with two submit buttons. The button's `value` picks `fromTotal` or `fromRest`. `app/sw.js` pre-caches every file under a versioned cache name.

## Goals / Non-Goals

**Goals:**
- Keep all money maths in `wht.js`, exact in cents, so every result reconciles to the cent with GST included.
- Reuse the WHT rate editor's behaviour for GST rather than duplicating it.

**Non-Goals:**
- GST on the "To pay" amount, or GST added on top of the total. GST is always a share of the total that is deducted from it (see proposal).
- Changing amount parsing, Le formatting, or the WHT rate rules.

## Decisions

**1. Mode ticks are native radio inputs styled as ticks.**
`<input type="radio" name="mode" value="total|rest">` inside `<label>`s, in a `<fieldset>` labelled "Amount is". Radios give the one-at-a-time rule, keyboard arrow navigation and screen-reader semantics for free. The tick look comes from CSS only. *Alternative:* two checkboxes kept exclusive with JS. Rejected: wrong semantics and extra code.

**2. The GST row reuses the WHT rate markup, plus a checkbox.**
The row mirrors the WHT line `<p class="rate">`: `<label><input type="checkbox" id="gst-on"> Add GST</label> · <button class="rate-chip" id="gst-edit"><span id="gst-value">15%</span> ✎</button> <span class="badge">custom</span>`. It uses the same `.rate-chip` and `.badge` classes, so the two chips look identical by construction (spec: "Looks like the WHT rate"). The chip is a sibling of the `<label>`, not inside it, so tapping it never toggles the checkbox (spec: "Tapping the rate does not toggle"). The GST row has no boxed tick style and no separate square pencil button. The Total / To pay ticks keep their boxed style because they are a choice between two modes, not a setting. The row sits between the mode ticks and the Calculate button. *Alternative:* the boxed tick with a pencil button beside it, as first built. Rejected: it made the GST rate look and behave differently from the WHT rate.

**3. One generic rate-editor helper in `main.js`.**
Refactor the WHT editor code into `makeRateEditor({ button, form, input, error, cancel, reset, badge, storageKey, defaultBp, onChange })`. WHT and GST each get one instance. `wht.parseRate` / `isValidRateBp` / `formatRate` are reused unchanged for GST, since the validation rules are identical. *Alternative:* copy-paste the WHT editor. Rejected: two copies would drift apart.

**4. Calculation API: extend `fromTotal` / `fromRest` with an optional GST rate.**
- `fromTotal(totalCents, whtBp, gstBp = 0)` → `{ total, tax, gst, rest }`, where `tax = round(total·wht)`, `gst = round(total·gst)` and `rest = total − tax − gst`.
- `fromRest(restCents, whtBp, gstBp = 0)` → `total = round(rest·10000 / (10000 − wht − gst))`, `tax = round(total·wht)`, `gst = total − rest − tax`. Without GST this reduces exactly to today's `tax = total − rest`.
- Both return `{ error: 'rates-too-high' }` when `whtBp + gstBp >= 10000`. `fromRest` also keeps `result-too-large`.
- Rounding is half up via the existing `roundDiv`. The derived value (rest in Total mode, GST in To pay mode) absorbs the ±1 cent so that the sum is exact.
- `gst` is `0` when `gstBp` is 0. The UI decides whether to show the line from the tick state, not from the amount.

*Alternative:* a separate `applyGst` step after WHT. Rejected: in To pay mode the total depends on both rates together, so they must be solved in one formula.

**5. Remember the last calculation input for live GST toggling.**
After a successful Calculate, store `lastCalc = { cents, mode }`. The GST checkbox `change` handler re-runs the calculation from `lastCalc` while results are visible. It does not use the current field text (spec: "Uses the calculated amount"). Hiding results clears `lastCalc`. This happens on a mode change, a WHT or GST rate save or reset, or an error. A shared `render(result)` function fills the `<dl>` and hides or shows the GST row.

**6. Storage keys.**
`gst-rate-bp` holds a custom GST rate and is removed at the default 1500. `gst-on` is `"1"` when ticked and removed when unticked. All storage access stays in `try/catch` as today. The mode tick is not remembered, because the spec says the app opens on "Total".

**7. Labels.**
The tax line becomes "WHT (x%)" so it reads clearly next to "GST (y%)". The direction line reads "Calculated from the total" or "Calculated from the amount to pay". The Calculate button is the primary green style. The old two-colour `.buttons` grid is removed.

**8. Service worker.**
Bump `CACHE` to `wht-calc-v3` so installed phones pick up the new HTML and JS.

## Risks / Trade-offs

- [The `button + button` CSS rule turns any second button blue] → The editor buttons already override it. Check the GST rate chip and the Calculate button, and give them explicit classes.
- [In To pay mode, GST is derived and may differ by 1 cent from GST rate × total] → This is accepted so that the totals reconcile exactly. Tests assert the reconciliation and the spec examples.
- [Users with the old cached app see the two buttons until the service worker updates] → The cache bump plus the existing `reg.update()` on load covers this.
- [The combined-rate error can appear on GST toggle with no amount problem] → It is shown in the existing error slot with its own message, and the result is hidden.

## Migration Plan

This is a static deploy through the existing GitHub Pages workflow, and there is no data to migrate. Existing `wht-rate-bp` values keep working. Roll back by reverting the commit; the new storage keys are ignored by the old version.
