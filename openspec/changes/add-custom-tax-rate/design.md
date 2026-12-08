# Design

## Context

The rate is currently a constant in `app/wht.js` (`RATE_PER_MILLE = 65n`), and `fromTotal`/`fromRest` read it directly. `app/main.js` wires one form with two submit buttons, and `app/index.html` shows the rate as static text (`<strong id="rate">6.5%</strong>`). Money is integer cents, with BigInt for the intermediate products. The required behaviour is in `specs/wht-calculation/spec.md`.

## Goals / Non-Goals

**Goals:**
- Keep the exact integer arithmetic for any allowed rate.
- Keep the change out of the way for 6.5% users: one tappable rate, with the editor hidden by default.

**Non-Goals:**
- A list of preset rates, per-calculation rates, or a history of past rates.
- Syncing the rate between devices.

## Decisions

### 1. Rate as integer basis points
- The rate is stored and passed as basis points (1 bp = 0.01%), so 6.5% = `650`. This is exact for "at most 2 decimals", needs no floats, and fits the existing BigInt arithmetic:
  - tax from total: `tax = roundHalfUp(total × bp / 10000)`
  - add tax: `total = roundHalfUp(rest × 10000 / (10000 − bp))`
- `fromTotal(cents, bp)` and `fromRest(cents, bp)` take the rate as a parameter, and `DEFAULT_RATE_BP = 650` replaces `RATE_PER_MILLE`. Keeping the functions pure leaves `wht.js` testable in Node and keeps storage out of it.
- Alternative considered: per-mille, as today. It can't represent 7.25%.

### 2. Overflow check in `fromRest`
- At rates near 100%, `rest × 10000 / (10000 − bp)` can reach about 10¹⁸ cents, beyond both the supported maximum and 2⁵³. `fromRest` compares the BigInt total with `MAX_CENTS` before converting to Number, and returns `{ error: 'result-too-large' }` when it is over.
- Side effect: at 6.5%, rests above about Le 934,999,999,999.99 now also return this error. Previously they produced a total above the stated maximum, so this makes the existing limit consistent.

### 3. `parseRate(str)` and `formatRate(bp)` in `wht.js`
- `parseRate` trims, strips one trailing `%`, and matches `^\d+(\.\d{1,2})?$`. It returns `{ bp }` when 0 < value < 100, otherwise `{ error }`, where error is one of `empty`, `not-a-number`, `out-of-range` or `too-many-decimals`. It builds `bp` from the digit strings, as `parseAmount` does, with no float parsing.
- `formatRate(bp)` turns 650 into "6.5%", 700 into "7%" and 725 into "7.25%" by trimming trailing zeros.

### 4. Inline editor, toggled by the rate
- The static `<strong id="rate">` becomes a `<button>` styled as a link-like chip ("6.5% ✎"). Next to it, a small "custom" badge is shown only when bp ≠ 650.
- Tapping it reveals a `<form id="rate-form">` placed just under the header: a text field (`inputmode="decimal"`), **Save** (submit), **Cancel**, and **Reset to 6.5%**, plus an error line. A separate form keeps Enter in the rate field from submitting the calculator form.
- The editor uses the `hidden` attribute, the same pattern as the results and the error. The rate button carries `aria-expanded` and `aria-controls` for screen readers.
- Alternatives considered: a settings page (more navigation for a single value), and a `<dialog>` (heavier, and it covers the screen). Inline is the least intrusive.

### 5. Persistence with `localStorage`
- The key is `wht-rate-bp` and the value is the bp integer as a string. On load, the stored value is read and checked with the same range rule (an integer from 1 to 9999); anything else falls back to 650.
- Save writes the key. Reset removes it, so 6.5% is never stored. Every access is wrapped in try/catch. If storage throws (private mode, or blocked), the rate still applies in memory for the session, as the spec requires.
- `localStorage` is per-origin. A new domain, as with a custom domain later, starts again at 6.5%, which is acceptable.

### 6. Results labelling and clearing
- The tax row label becomes `Tax (<rate>)`, set from `formatRate(currentBp)` at calculation time.
- On a successful save or reset, `results.hidden = true`.

### 7. Release
- Bump `CACHE` in `app/sw.js` above the deployed version so installed apps fetch the new files.

## Risks / Trade-offs

- [The user sets a wrong rate and forgets] → The custom badge and the rate in the "Tax (x%)" label make it visible. Reset is one tap away.
- [A stored rate becomes corrupt or is tampered with] → It is validated on load and falls back to 6.5%.
- [The display changes for very large rests at 6.5%] → An error now appears where a total above the maximum used to. This only affects amounts near Le 1 trillion.
