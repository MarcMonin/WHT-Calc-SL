## ADDED Requirements

### Requirement: Calculation mode ticks
Below the amount field the app SHALL show two ticks, "Total" and "To pay". Exactly one SHALL be ticked at any time, and ticking one SHALL untick the other. "Total" SHALL be ticked when the app opens.

#### Scenario: Default mode
- **WHEN** the user opens the app
- **THEN** "Total" is ticked and "To pay" is not

#### Scenario: Switch mode
- **WHEN** "Total" is ticked and the user ticks "To pay"
- **THEN** "To pay" is ticked and "Total" is unticked

### Requirement: Calculate button
The app SHALL show a single "Calculate" button that calculates the amount in the ticked mode. Pressing Enter in the amount field SHALL do the same as pressing "Calculate". No other control on the main screen SHALL start a calculation.

#### Scenario: Calculate in ticked mode
- **WHEN** "To pay" is ticked, the user enters "935" and presses "Calculate"
- **THEN** the result is worked out in "To pay" mode

#### Scenario: Enter key
- **WHEN** the user enters "1000" and presses Enter on the keypad
- **THEN** the result is shown as if "Calculate" had been pressed

### Requirement: Switching mode hides the result
When a result is shown and the user changes the ticked mode, the app SHALL hide that result until "Calculate" is pressed again.

#### Scenario: Result hidden on mode change
- **WHEN** a result calculated in "Total" mode is shown and the user ticks "To pay"
- **THEN** no result is shown until the user presses "Calculate"

### Requirement: Total mode
When "Total" is ticked, the app SHALL treat the amount as the total. It SHALL compute the WHT as the current WHT rate of the total, rounded to 2 decimal places (half up), and the rest as the total minus the WHT and minus any GST.

#### Scenario: Round amount
- **WHEN** the rate is 6.5%, GST is not ticked, "Total" is ticked, and the user enters "1000" and presses "Calculate"
- **THEN** the app shows total Le 1,000.00, WHT Le 65.00, rest Le 935.00

#### Scenario: Tax needs rounding
- **WHEN** the rate is 6.5%, GST is not ticked, "Total" is ticked, and the user enters "123.45" and presses "Calculate"
- **THEN** the app shows total Le 123.45, WHT Le 8.02, rest Le 115.43

#### Scenario: Custom rate
- **WHEN** the rate is 7.25%, GST is not ticked, "Total" is ticked, and the user enters "1000" and presses "Calculate"
- **THEN** the app shows total Le 1,000.00, WHT Le 72.50, rest Le 927.50

### Requirement: To pay mode
When "To pay" is ticked, the app SHALL treat the amount as the rest left to pay after tax. It SHALL compute the total as rest ÷ (1 − current WHT rate − any GST rate), rounded to 2 decimal places (half up), and the WHT as the WHT rate of that total (half up). Any GST SHALL be the total minus the rest and the WHT; without GST, the WHT is the total minus the rest.

#### Scenario: Round amount
- **WHEN** the rate is 6.5%, GST is not ticked, "To pay" is ticked, and the user enters "935" and presses "Calculate"
- **THEN** the app shows total Le 1,000.00, WHT Le 65.00, rest Le 935.00

#### Scenario: Total needs rounding
- **WHEN** the rate is 6.5%, GST is not ticked, "To pay" is ticked, and the user enters "100" and presses "Calculate"
- **THEN** the app shows total Le 106.95, WHT Le 6.95, rest Le 100.00

#### Scenario: Custom rate
- **WHEN** the rate is 7%, GST is not ticked, "To pay" is ticked, and the user enters "930" and presses "Calculate"
- **THEN** the app shows total Le 1,000.00, WHT Le 70.00, rest Le 930.00

## MODIFIED Requirements

### Requirement: Invalid input is rejected
When the amount is empty, zero, negative, not a number, or has more than 2 decimal places, the app SHALL show an error message and SHALL NOT show results.

#### Scenario: Empty amount
- **WHEN** the amount field is empty and the user presses "Calculate"
- **THEN** an error message asks for an amount and no results are shown

#### Scenario: Zero or negative amount
- **WHEN** the user enters "0" or "-50" and presses "Calculate"
- **THEN** an error message says the amount must be greater than zero and no results are shown

#### Scenario: Too many decimals
- **WHEN** the user enters "10.555" and presses "Calculate"
- **THEN** an error message says at most 2 decimal places are allowed and no results are shown

### Requirement: Results add up exactly
For every result, the WHT plus any GST plus the rest SHALL equal the total exactly at 2 decimal places, with no floating-point error in any displayed value, in either mode, at any allowed rate, with or without GST.

#### Scenario: Displayed values reconcile
- **WHEN** any valid amount is calculated in either mode at any allowed rates, with GST ticked or not
- **THEN** the displayed WHT plus the displayed GST (if shown) plus the displayed rest equals the displayed total to the cent

### Requirement: Result display
The app SHALL show the total, the WHT and the rest together, plus the GST when GST is included. Each SHALL be in Leones with a "Le" prefix, thousands separators, and exactly 2 decimal places. The WHT line SHALL be labelled with the WHT rate used, and the app SHALL indicate the mode that produced the result.

#### Scenario: Large amount formatting
- **WHEN** the rate is 6.5%, GST is not ticked, "Total" is ticked, and the user enters "2500000" and presses "Calculate"
- **THEN** the app shows total Le 2,500,000.00, WHT (6.5%) Le 162,500.00, rest Le 2,337,500.00, labelled as calculated from the total

#### Scenario: New calculation replaces the old one
- **WHEN** a result is shown and the user ticks the other mode and presses "Calculate"
- **THEN** the previous result is replaced by the new one and the label shows the new mode

### Requirement: Change the tax rate
Tapping the WHT rate shown on the main screen SHALL open an inline rate editor holding a rate field (prefilled with the current rate), a Save action, a Cancel action, and a "Reset to 6.5%" action. The editor SHALL be hidden until the rate is tapped. Apart from the GST rate control, the main screen SHALL offer no other rate control.

#### Scenario: Editor hidden by default
- **WHEN** the user opens the app
- **THEN** no rate field is visible, only the rates themselves

#### Scenario: Save a new rate
- **WHEN** the user taps the rate, enters "7.25" and presses Save
- **THEN** the editor closes, the screen shows "7.25%", and the next calculation uses 7.25%

#### Scenario: Cancel
- **WHEN** the user taps the rate, changes the field, and presses Cancel
- **THEN** the editor closes and the rate is unchanged

### Requirement: Result too large
When "To pay" mode would produce a total greater than Le 999,999,999,999.99, the app SHALL show an error saying the result is too large and SHALL NOT show results.

#### Scenario: High rate overflow
- **WHEN** the rate is 99.99%, GST is not ticked, "To pay" is ticked, and the user enters "999999999999.99" and presses "Calculate"
- **THEN** an error says the result is too large and no results are shown

#### Scenario: Overflow with GST
- **WHEN** the rates are 6.5% WHT and 15% GST, GST is ticked, "To pay" is ticked, and the user enters "800000000000" and presses "Calculate"
- **THEN** an error says the result is too large and no results are shown

## REMOVED Requirements

### Requirement: Calculate tax from total
**Reason**: The "Calculate tax from total" button is replaced by the "Total" tick and the "Calculate" button.
**Migration**: Tick "Total" and press "Calculate". The calculation is the same; see "Total mode".

### Requirement: Add tax to total
**Reason**: The "Add Tax to total" button is replaced by the "To pay" tick and the "Calculate" button.
**Migration**: Tick "To pay" and press "Calculate". The calculation is the same; see "To pay mode".
