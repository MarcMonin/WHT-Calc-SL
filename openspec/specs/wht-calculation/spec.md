# wht-calculation Specification

## Purpose

Calculate Sierra Leone withholding tax (WHT) at a 6.5% default rate, or a custom rate the user sets, in both directions: taking the tax out of a total to get the tax and the rest, or adding tax to a known rest to get the tax and the total.

## Requirements

### Requirement: Amount input
The app SHALL provide a single amount field that accepts a positive number with at most 2 decimal places and SHALL open a numeric keypad on Android.

#### Scenario: Numeric keypad
- **WHEN** the user taps the amount field on an Android phone
- **THEN** a numeric (decimal) keypad is shown

#### Scenario: Valid amount accepted
- **WHEN** the user enters "1000" or "1500.50"
- **THEN** the amount is accepted for calculation

### Requirement: Invalid input is rejected
When the amount is empty, zero, negative, not a number, or has more than 2 decimal places, the app SHALL show an error message and SHALL NOT show results.

#### Scenario: Empty amount
- **WHEN** the amount field is empty and the user presses either button
- **THEN** an error message asks for an amount and no results are shown

#### Scenario: Zero or negative amount
- **WHEN** the user enters "0" or "-50" and presses either button
- **THEN** an error message says the amount must be greater than zero and no results are shown

#### Scenario: Too many decimals
- **WHEN** the user enters "10.555" and presses either button
- **THEN** an error message says at most 2 decimal places are allowed and no results are shown

### Requirement: Results add up exactly
For every result, the tax plus the rest SHALL equal the total exactly at 2 decimal places, with no floating-point error in any displayed value, at any allowed rate.

#### Scenario: Displayed values reconcile
- **WHEN** any valid amount is calculated with either button at any allowed rate
- **THEN** the displayed tax plus the displayed rest equals the displayed total to the cent

### Requirement: Result display
The app SHALL show the total, the tax, and the rest together, each in Leones with a "Le" prefix, thousands separators, and exactly 2 decimal places. It SHALL label the tax with the rate used and SHALL indicate which button produced the result.

#### Scenario: Large amount formatting
- **WHEN** the rate is 6.5% and the user enters "2500000" and presses "Calculate tax from total"
- **THEN** the app shows total Le 2,500,000.00, tax (6.5%) Le 162,500.00, rest Le 2,337,500.00, labelled as tax taken from the total

#### Scenario: New calculation replaces the old one
- **WHEN** a result is shown and the user presses the other button
- **THEN** the previous result is replaced by the new one and the label shows the new direction

### Requirement: Calculate tax from total
When the user presses the "Calculate tax from total" button, the app SHALL treat the amount as the total, SHALL compute the tax as the current rate of the total rounded to 2 decimal places (half up), and SHALL compute the rest as total minus tax.

#### Scenario: Round amount
- **WHEN** the rate is 6.5% and the user enters "1000" and presses "Calculate tax from total"
- **THEN** the app shows total Le 1,000.00, tax Le 65.00, rest Le 935.00

#### Scenario: Tax needs rounding
- **WHEN** the rate is 6.5% and the user enters "123.45" and presses "Calculate tax from total"
- **THEN** the app shows total Le 123.45, tax Le 8.02, rest Le 115.43

#### Scenario: Custom rate
- **WHEN** the rate is 7.25% and the user enters "1000" and presses "Calculate tax from total"
- **THEN** the app shows total Le 1,000.00, tax Le 72.50, rest Le 927.50

### Requirement: Add tax to total
When the user presses the "Add Tax to total" button, the app SHALL treat the amount as the rest left after tax, SHALL compute the total as rest ÷ (1 − current rate) rounded to 2 decimal places (half up), and SHALL compute the tax as total minus rest.

#### Scenario: Round amount
- **WHEN** the rate is 6.5% and the user enters "935" and presses "Add Tax to total"
- **THEN** the app shows total Le 1,000.00, tax Le 65.00, rest Le 935.00

#### Scenario: Total needs rounding
- **WHEN** the rate is 6.5% and the user enters "100" and presses "Add Tax to total"
- **THEN** the app shows total Le 106.95, tax Le 6.95, rest Le 100.00

#### Scenario: Custom rate
- **WHEN** the rate is 7% and the user enters "930" and presses "Add Tax to total"
- **THEN** the app shows total Le 1,000.00, tax Le 70.00, rest Le 930.00

### Requirement: Default tax rate
The app SHALL use 6.5% as the tax rate whenever no custom rate has been set, and SHALL always show the current rate on the main screen.

#### Scenario: First launch
- **WHEN** the user opens the app for the first time
- **THEN** the screen shows the rate as "6.5%" and calculations use 6.5%

### Requirement: Change the tax rate
Tapping the rate shown on the main screen SHALL open an inline rate editor holding a rate field (prefilled with the current rate), a Save action, a Cancel action, and a "Reset to 6.5%" action. The editor SHALL be hidden until the rate is tapped, and the main screen SHALL offer no other rate control.

#### Scenario: Editor hidden by default
- **WHEN** the user opens the app
- **THEN** no rate field is visible, only the rate itself

#### Scenario: Save a new rate
- **WHEN** the user taps the rate, enters "7.25" and presses Save
- **THEN** the editor closes, the screen shows "7.25%", and the next calculation uses 7.25%

#### Scenario: Cancel
- **WHEN** the user taps the rate, changes the field, and presses Cancel
- **THEN** the editor closes and the rate is unchanged

### Requirement: Rate validation
The app SHALL accept a rate greater than 0 and less than 100, with at most 2 decimal places and an optional trailing "%". For any other input it SHALL show an error in the editor, keep the editor open, and leave the current rate unchanged.

#### Scenario: Valid forms
- **WHEN** the user saves "7", "7.25", or "7.5%"
- **THEN** the rate becomes 7%, 7.25%, or 7.5% respectively

#### Scenario: Out of range
- **WHEN** the user saves "0", "100", or "-3"
- **THEN** an error says the rate must be between 0 and 100% and the rate is unchanged

#### Scenario: Not a number or too precise
- **WHEN** the user saves "", "abc", or "7.125"
- **THEN** an error is shown and the rate is unchanged

### Requirement: Custom rate is remembered
A saved custom rate SHALL be kept on the device and used again after the app is closed and reopened, including offline, until the user changes or resets it. If the device cannot store it, the rate SHALL still apply until the app is closed.

#### Scenario: Reopen the app
- **WHEN** the user saves 7% and later closes and reopens the app
- **THEN** the screen shows "7%" and calculations use 7%

### Requirement: Reset to default rate
The "Reset to 6.5%" action SHALL set the rate back to 6.5%, forget any stored custom rate, and close the editor.

#### Scenario: Reset
- **WHEN** the rate is 7% and the user taps the rate and presses "Reset to 6.5%"
- **THEN** the screen shows "6.5%" and, after reopening the app, the rate is still 6.5%

### Requirement: Custom rate is indicated
When the current rate differs from 6.5%, the main screen SHALL mark it as a custom rate next to the rate.

#### Scenario: Custom marker
- **WHEN** the rate is 7%
- **THEN** the screen shows "7%" marked as custom

#### Scenario: No marker at default
- **WHEN** the rate is 6.5%
- **THEN** no custom marker is shown

### Requirement: Changing the rate clears results
When the rate is saved or reset, the app SHALL hide any result currently shown.

#### Scenario: Result cleared
- **WHEN** a result is shown and the user saves a new rate
- **THEN** the result is no longer shown

### Requirement: Result too large
When "Add Tax to total" would produce a total greater than Le 999,999,999,999.99, the app SHALL show an error saying the result is too large and SHALL NOT show results.

#### Scenario: High rate overflow
- **WHEN** the rate is 99.99% and the user enters "999999999999.99" and presses "Add Tax to total"
- **THEN** an error says the result is too large and no results are shown
