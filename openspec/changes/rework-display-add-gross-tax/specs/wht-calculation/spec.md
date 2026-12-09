## REMOVED Requirements

### Requirement: Calculate tax from total
**Reason**: The two buttons are replaced by fixed Total and Net fields that calculate as the user types.
**Migration**: See "Enter the total". The numbers are unchanged.

### Requirement: Add tax to total
**Reason**: The two buttons are replaced by fixed Total and Net fields that calculate as the user types.
**Migration**: See "Enter the net". The numbers are unchanged.

### Requirement: Changing the rate clears results
**Reason**: With live fields, the app can recalculate from the value the user typed instead of hiding it.
**Migration**: See "Changing a rate recalculates".

## MODIFIED Requirements

### Requirement: Amount input
The app SHALL provide two editable amount fields, Total and Net, each accepting a positive number with at most 2 decimal places, and each SHALL open a numeric keypad on Android.

#### Scenario: Numeric keypad
- **WHEN** the user taps the Total or the Net field on an Android phone
- **THEN** a numeric (decimal) keypad is shown

#### Scenario: Valid amount accepted
- **WHEN** the user types "1000" or "1500.50" in the Total or the Net field
- **THEN** the amount is accepted for calculation

### Requirement: Invalid input is rejected
When the field the user is typing in holds a value that is zero, negative, not a number, or has more than 2 decimal places, the app SHALL show an error message under that field and SHALL leave the other fields blank. An empty field SHALL blank the other fields without an error.

#### Scenario: Empty amount
- **WHEN** the user deletes everything in the field they typed in
- **THEN** the other fields are blank and no error is shown

#### Scenario: Zero or negative amount
- **WHEN** the user types "0" or "-50" in the Total or the Net field
- **THEN** an error message says the amount must be greater than zero and the other fields are blank

#### Scenario: Too many decimals
- **WHEN** the user types "10.555" in the Total or the Net field
- **THEN** an error message says at most 2 decimal places are allowed and the other fields are blank

### Requirement: Results add up exactly
For every result, the total plus the GST (when on) minus the WHT SHALL equal the net exactly at 2 decimal places, with no floating-point error in any displayed value, at any allowed rate.

#### Scenario: Displayed values reconcile
- **WHEN** any valid amount is typed in the Total or the Net field at any allowed rate
- **THEN** the displayed total plus the displayed GST (zero when off) minus the displayed WHT equals the displayed net to the cent

### Requirement: Result display
The app SHALL always show the fields Total, WHT, and Net, in that order, each amount in Leones with thousands separators and exactly 2 decimal places. It SHALL label the WHT line with the WHT rate used, e.g. "WHT (6.5%)".

#### Scenario: Large amount formatting
- **WHEN** the rate is 6.5% and the user types "2500000" in the Total field
- **THEN** the app shows Total 2,500,000.00, WHT (6.5%) Le 162,500.00, Net 2,337,500.00

#### Scenario: New calculation replaces the old one
- **WHEN** values are shown and the user types a new amount in the other field
- **THEN** the fields show the result of the new amount and the field typed in before is now marked as calculated

### Requirement: Change the tax rate
The main screen SHALL show an "Edit rates" button that opens an inline Edit rates panel grouping every rate setting: a "Withholding tax (WHT) rate" field (prefilled with the current rate), the GST controls, a Save action, a Cancel action, and a "Reset rates" action. The panel SHALL use the full tax names, SHALL be hidden until Edit rates is tapped, and the main screen SHALL offer no other rate control.

#### Scenario: Editor hidden by default
- **WHEN** the user opens the app
- **THEN** no rate field is visible, only the Edit rates button

#### Scenario: Save a new rate
- **WHEN** the user taps Edit rates, enters "7.25" as the WHT rate and presses Save
- **THEN** the panel closes, the WHT line is labelled "WHT (7.25%)", and calculations use 7.25%

#### Scenario: Cancel
- **WHEN** the user taps Edit rates, changes the fields, and presses Cancel
- **THEN** the panel closes and every setting is unchanged

### Requirement: Reset to default rate
The "Reset rates" action SHALL set the WHT rate back to 6.5% and the GST rate back to 15%, forget any stored custom rates, and close the panel. It SHALL NOT change whether GST is on.

#### Scenario: Reset
- **WHEN** the WHT rate is 7% and the user taps Edit rates and presses "Reset rates"
- **THEN** the WHT line is labelled "WHT (6.5%)" and, after reopening the app, the rate is still 6.5%

### Requirement: Result too large
When the calculated Total or Net would be greater than 999,999,999,999.99, the app SHALL show an error saying the result is too large and SHALL leave the other fields blank.

#### Scenario: High rate overflow
- **WHEN** the WHT rate is 99.99% and the user types "999999999999.99" in the Net field
- **THEN** an error says the result is too large and the other fields are blank

## ADDED Requirements

### Requirement: Enter the total
When the user types an amount in the Total field, the app SHALL compute the WHT as the WHT rate of the total rounded to 2 decimal places (half up), and SHALL fill in the Net as total minus WHT (plus GST when on).

#### Scenario: Round amount
- **WHEN** the rate is 6.5% and the user types "1000" in the Total field
- **THEN** the app shows WHT Le 65.00 and Net 935.00

#### Scenario: WHT needs rounding
- **WHEN** the rate is 6.5% and the user types "123.45" in the Total field
- **THEN** the app shows WHT Le 8.02 and Net 115.43

#### Scenario: Custom rate
- **WHEN** the rate is 7.25% and the user types "1000" in the Total field
- **THEN** the app shows WHT Le 72.50 and Net 927.50

### Requirement: Enter the net
When the user types an amount in the Net field, the app SHALL fill in the Total that leaves exactly that net, rounded to 2 decimal places (half up), and SHALL show the WHT as the WHT rate of that total whenever such a total exists; otherwise the WHT SHALL absorb the one-cent difference.

#### Scenario: Round amount
- **WHEN** the rate is 6.5% and the user types "935" in the Net field
- **THEN** the app shows Total 1,000.00 and WHT Le 65.00

#### Scenario: Total needs rounding
- **WHEN** the rate is 6.5% and the user types "100" in the Net field
- **THEN** the app shows Total 106.95 and WHT Le 6.95

#### Scenario: Custom rate
- **WHEN** the rate is 7% and the user types "930" in the Net field
- **THEN** the app shows Total 1,000.00 and WHT Le 70.00

### Requirement: Live calculation
The other fields SHALL update on every keystroke, with no button to press. A hint above the fields SHALL tell the user to type the amount they know in Total or Net, and the editable field the user did not type in SHALL be marked as calculated.

#### Scenario: Fill as you type
- **WHEN** the rate is 6.5% and the user types "1", "10", "100" in the Total field
- **THEN** after each keystroke the Net shows 0.93, 9.35, 93.50

#### Scenario: Calculated marker
- **WHEN** the user types in the Total field
- **THEN** the Net field is marked as calculated and the Total field is not

#### Scenario: Edit the calculated field
- **WHEN** the Net field shows a calculated value and the user types in it
- **THEN** the Net becomes the entered value, the Total is recalculated, and the Total field is marked as calculated

### Requirement: Clear the fields
The app SHALL offer a Clear action that empties every field, removes any error and any calculated marker, and puts the cursor in the Total field.

#### Scenario: Clear
- **WHEN** values are shown and the user presses Clear
- **THEN** every field is blank and the Total field has focus

### Requirement: Changing a rate recalculates
When a rate is saved or reset, or GST is turned on or off, the app SHALL recalculate the other fields from the value the user typed, using the new settings.

#### Scenario: Recalculate on save
- **WHEN** the user has typed "1000" in the Total field at 6.5% and saves a WHT rate of 7%
- **THEN** the Total still shows 1000 and the app shows WHT (7%) Le 70.00 and Net 930.00
