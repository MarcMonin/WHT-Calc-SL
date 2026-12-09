# Design

## Context

- **Calculation (`app/wht.js`):** pure functions on integer cents with BigInt intermediates.
  - `fromTotal` / `fromRest` take the WHT rate in basis points.
  - `fromRest` computes `total = round(rest / (1 − w))` and derives the tax as `total − rest`.
- **Screen (`app/main.js`):** reads one amount field. Two submit buttons pick the direction.
  - A rate chip opens an inline editor (WHT rate, Save / Cancel / Reset).
  - The rate is stored in `localStorage` under `wht-rate-bp`.
- **Delivery:** vanilla JS, no build step, about 30 KB, offline through a scope-named service worker cache (`VERSION` in `app/sw.js`). `main` and `dev` share one origin, so they share `localStorage`.

See proposal.md for motivation, and the delta specs for the required behaviour and numbers.

## Goals / Non-Goals

**Goals:**
- One calculation core for both directions, with and without GST.
- The new screen stays as small and dependency-free as today.

**Non-Goals:**
- An "invoice total including GST" line. Total + GST can be added later as a read-only line if users ask.
- Any change to how WHT is computed when GST is off. Every existing result must stay identical.
- Remembering the typed amount across launches.

## Decisions

### 1. Calculation core: `fromTotal(B, w, g)` and `fromNet(N, w, g)`

All values are cents and basis points, with `g = 0` meaning GST off.

- `fromTotal`: `G = round(B·g)`, `W = round(B·w)`, `N = B + G − W`.
- `fromNet`:
  - estimate `B0 = round(N / (1 + g − w))`;
  - try `B0`, then `B0 − 1` and `B0 + 1`, keeping the first `B` whose `fromTotal(B)` gives exactly `N`. Then both taxes match their rates exactly;
  - if none matches, use `B0` with `G = round(B0·g)` and derive `W = B0 + G − N`, so the values still reconcile.
- Each returns `{ total, gst, wht, net }` or `{ error: 'result-too-large' }` when the calculated side exceeds `MAX_CENTS`.

Why search instead of only deriving the tax as today:
- With two taxes, a derived WHT is off by a cent far more often.
- The search costs three tries and keeps exact rates whenever possible.

Checked with a scratch sweep over every net from Le 0.01 to Le 2,000.00 at five rate pairs:
- with `g = 0`, the search gives the same total as today's `fromRest` for every value, so existing results don't change;
- no tax ever comes out negative.

`fromRest` is removed. Both directions go through the same code, and `g = 0` covers the old behaviour.

`1 + g − w` is always positive because `g > 0` or `g = 0`, and `w < 100%`, so the division is safe.

### 2. Screen layout: fixed fields, Total and Net editable

The rows, top to bottom:
- **Total**: `<input>`, editable;
- **GST (15%)**: read-only, `hidden` unless on;
- **WHT (6.5%)**: read-only;
- **Net**: `<input>`, editable.

Placed around them:
- the hint "Type the amount you know: Total or Net" sits above the fields;
- each editable field has its own error line;
- the Clear button sits below the fields.

Inputs use `inputmode="decimal"` and `type="text"`, as today. The "Le" currency sits in the label ("Total (Le)") so the input holds only digits.

The calculated input gets `data-calculated` (styled with a muted background and a small "calculated" tag), and its value is written as `1,000.00`, which `parseAmount` already accepts. Read-only lines are plain text in `<output>` elements.

Alternative considered: a "Total | Net" switch above a single input. Rejected by the user in favour of both fields being typeable.

### 3. Live calculation and the "source" field

`main.js` keeps `source` (`'total'` or `'net'`), which is the field the user last typed in.

- On `input`:
  - set `source` to that field and parse it;
  - when it parses, run `fromTotal` / `fromNet` and fill the other fields;
  - when it doesn't, blank the other fields and show the error, unless the field is empty, which shows no error.
- The source field's text is never rewritten while the user types, so the cursor never jumps.
- A rate save, reset or GST toggle re-runs the same function on the source field, which gives "Changing a rate recalculates".
- Enter does nothing (the form's `submit` is prevented), because there is nothing to submit.

### 4. Edit rates button and panel

The rate chip in the header is replaced by an **Edit rates** button. It keeps the chip's `aria-expanded` / `aria-controls` toggle behaviour. The existing rate editor form becomes the Edit rates panel, holding, top to bottom:
- the "Withholding tax (WHT) rate" field;
- the "Add Goods and Services Tax (GST)" checkbox;
- the "Goods and Services Tax (GST) rate" field (shown only while ticked);
- Save / Cancel / Reset rates.

How it behaves:
- **Save** validates both rate fields, but the GST field only while ticked. On any error, nothing is applied and each error shows under its own field.
- **Cancel** discards the panel's edits and restores the panel from the current settings the next time it opens.

Naming is split by place, so the screen stays short and the panel stays self-explanatory:
- full names inside the panel only;
- "WHT" / "GST" everywhere on the main screen.

Because the chip goes away, the current rates are shown in the line labels ("WHT (6.5%)", "GST (15%)"). The "custom" badge moves next to the WHT label and still reflects only the WHT rate.

Storage:
- new keys `wht-gst-on` (`'1'` or absent) and `wht-gst-bp`;
- defaults are removed, as `storeRate` does today;
- loading validates them with `isValidRateBp` and falls back to off / 15%.

### 5. Version bump

Bump `VERSION` in `app/sw.js` (to `wht-calc-v3`) so installed phones fetch the new screen.

## Risks / Trade-offs

- [Users may not know which field to type in] → the hint, the "calculated" tag on the other field, and Total having focus on load.
- [Typing in the calculated field overwrites it] → expected behaviour (spec "Edit the calculated field"). Clear is one tap away.
- [WHT occasionally differs by one cent from rate × total when typing a net] → the same trade-off the app already makes. The search makes it rarer, and the spec states it.
- [Thousands separators in the calculated field] → `parseAmount` already strips commas, so editing that field works.
- [`main` and `dev` share `localStorage`] → turning GST on in the dev copy also turns it on in the real app. This is documented in the README and acceptable for an optional toggle.

## Migration Plan

Ship it like before, by bumping the service worker version:
1. Push to `dev` and check the app at `/dev/`.
2. Merge into `main`.

A saved WHT rate keeps working because its key is unchanged. To roll back, revert the merge. The new storage keys are simply ignored by the old version.
