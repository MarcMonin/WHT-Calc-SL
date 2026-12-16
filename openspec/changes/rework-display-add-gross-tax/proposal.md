# Proposal

## Why

The two buttons ("Calculate tax from total" / "Add Tax to total") are hard to tell apart: users have to work out which direction they need before they see any numbers. Some invoices also carry a Goods and Services Tax (GST, 15% by default) on top of the amount, which the app cannot handle today. This is an edge case, so it must stay out of the way for everyone else.

## What Changes

- **BREAKING (UI)**: Replace the single amount field and the two buttons with a fixed set of fields that is always visible: **Total**, **WHT**, **Net**. Total and Net are both editable. Typing in either one fills in the other fields as you type, with no button press. WHT is read-only.
- A short hint above the fields ("Type the amount you know: Total or Net"). The field the user did not type in is marked "calculated", so it is clear which value came from the user. A **Clear** button empties everything.
- Rename "Tax" to **WHT** and "Rest" to **Net** on screen. The "Tax taken from / added to the total" direction label goes away; the fields themselves show it.
- **BREAKING (UI)**: The rate chip ("6.5% ✎") is replaced by an **Edit rates** button.
  - It opens the **Edit rates** panel, which groups every rate setting: the WHT rate, the GST tick, the GST rate, Save, Cancel and **Reset rates**.
  - The panel uses the full names: "Withholding tax (WHT) rate", "Add Goods and Services Tax (GST)", "Goods and Services Tax (GST) rate".
  - The main screen uses the short names WHT and GST. Current rates show in the line labels, e.g. "WHT (6.5%)", "GST (15%)".
- New optional **GST**:
  - It is off by default and invisible until the "Add Goods and Services Tax (GST)" box in the Edit rates panel is ticked. The GST rate field only appears while the box is ticked.
  - When on, a read-only **GST** line appears between Total and WHT.
  - It is added on top of the total. WHT stays a percentage of the total before GST, so Net = Total + GST − WHT.
- The GST rate defaults to **15%** and can be changed, with the same validation as the WHT rate. The tick and the GST rate are remembered on the phone, like the WHT rate.
- "Reset to 6.5%" becomes **Reset rates**: WHT back to 6.5% and GST back to 15%. The GST tick is left as it is.
- Changing a rate now **recalculates** from the value the user typed, instead of clearing the result.

## Capabilities

### New Capabilities
- `gst`: the optional Goods and Services Tax: turning it on and off, its rate (15% by default, customizable, remembered), and how it enters the calculation and display.

### Modified Capabilities
- `wht-calculation`:
  - amount input moves to the Total and Net fields, with live calculation;
  - the two button-driven calculation requirements are replaced by "enter the total" / "enter the net";
  - result display uses the WHT/Net labels with no direction label;
  - the rate editor opens from the Edit rates button and uses the full tax names;
  - changing a rate recalculates instead of clearing;
  - the reset action resets both rates;
  - the overflow error applies to whichever field is calculated.
- `app-delivery`: the offline and layout scenarios refer to the two buttons, which no longer exist. They now refer to the fields.

## Impact

- `app/index.html`, `app/main.js`, `app/styles.css`: new field layout, live calculation, Edit rates button and panel with the GST tick and rate.
- `app/wht.js`:
  - the calculation becomes "from total" / "from net" with an optional GST rate;
  - the net direction searches for an exact total, so both taxes match their rates whenever possible.
- `tests/wht.test.mjs`: GST cases, the exact-total search, and reconciliation with and without GST.
- `README.md`: new usage instructions and wording.
- `app/sw.js`: bump `VERSION` so installed phones get the new screen.
- Stored data:
  - new `localStorage` keys for the GST tick and GST rate;
  - the existing WHT rate key is unchanged, so saved custom rates carry over.
