# Proposal

## Why

Working out Sierra Leone withholding tax (WHT) at 6.5% by hand is slow and error-prone, especially going backwards from a net amount ("I received X after tax; what was the gross and how much was withheld?"). A tiny phone app that does both directions instantly, and that can be passed around without an app store, removes that friction.

## What Changes

- New mobile-friendly calculator app with a single amount input and two actions:
  - **From total**: treat the input as the gross amount, return the 6.5% cut (WHT) and the rest (net).
  - **From rest**: treat the input as the net amount already left after the cut, return the cut and the original total (gross = net ÷ 0.935).
- Fixed WHT rate of 6.5%, shown on screen, not editable.
- Results shown in Leones (Le) with thousands separators and 2 decimal places; cut + rest always equals the total exactly as displayed.
- Delivered as an installable, offline-capable Progressive Web App (PWA) targeting Android: shared by link (or as static files), installed via "Add to Home screen", no app store. iOS is not a target (it may work, but is not tested).

## Capabilities

### New Capabilities
- `wht-calculation`: the 6.5% withholding tax calculation in both directions (from total, from rest), input validation, rounding, and how results are presented.
- `app-delivery`: how the app is distributed and run: lightweight, installable to the Android home screen without a store, and usable offline after first load.

### Modified Capabilities
- None (no existing specs).

## Impact

- Greenfield: adds the app's static files (HTML/CSS/JS, web manifest, service worker, icons) at the repo root area chosen in design; README updated with how to share and install.
- No backend, no accounts, no network calls after the first load, no runtime dependencies.
- Needs a static HTTPS host (e.g. GitHub Pages) for install and offline support to work on Android.
