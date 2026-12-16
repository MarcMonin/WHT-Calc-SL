## Purpose

An optional Goods and Services Tax (GST), 15% by default and customizable, added on top of the total for the occasional invoice that carries it. It stays hidden from users who never turn it on.

## ADDED Requirements

### Requirement: GST is off by default
GST SHALL be off until the user turns it on. While it is off, the main screen SHALL show no GST line or GST control, and calculations SHALL ignore it.

#### Scenario: First launch
- **WHEN** the user opens the app for the first time
- **THEN** only Total, WHT, and Net are shown, with no GST line

### Requirement: Turn GST on or off
The Edit rates panel SHALL hold an "Add Goods and Services Tax (GST)" tick box. Saving with the box ticked SHALL turn GST on; saving with it unticked SHALL turn it off. The "Goods and Services Tax (GST) rate" field SHALL be shown in the panel only while the box is ticked.

#### Scenario: Turn on
- **WHEN** the user taps Edit rates, ticks "Add Goods and Services Tax (GST)" and presses Save
- **THEN** a GST line appears between Total and WHT

#### Scenario: Turn off
- **WHEN** GST is on and the user unticks "Add Goods and Services Tax (GST)" and presses Save
- **THEN** the GST line disappears and calculations ignore it

#### Scenario: Rate field follows the tick
- **WHEN** the user ticks or unticks "Add Goods and Services Tax (GST)" in the panel
- **THEN** the GST rate field is shown or hidden at once

### Requirement: GST rate
The GST rate SHALL default to 15%. The user SHALL be able to change it in the Edit rates panel, and the new rate SHALL apply on Save.

#### Scenario: Default rate
- **WHEN** the user turns GST on for the first time
- **THEN** the GST rate is 15%

#### Scenario: Custom rate
- **WHEN** GST is on and the user enters "18" as the GST rate and presses Save
- **THEN** calculations use a GST of 18%

### Requirement: GST rate validation
The GST rate SHALL follow the same rules as the WHT rate: greater than 0 and less than 100, at most 2 decimal places, optional trailing "%". For any other input the panel SHALL show an error, stay open, and change no setting.

#### Scenario: Invalid GST rate
- **WHEN** GST is ticked and the user enters "abc" or "100" as the GST rate and presses Save
- **THEN** an error is shown under the GST rate field and no setting changes

### Requirement: GST settings are remembered
Whether GST is on, and a custom GST rate, SHALL be kept on the device and used again after the app is closed and reopened, including offline. If the device cannot store them, they SHALL still apply until the app is closed.

#### Scenario: Reopen the app
- **WHEN** the user turns GST on at 18% and later closes and reopens the app
- **THEN** the GST line is shown and calculations use 18%

### Requirement: GST is labelled with its rate
While GST is on, the GST line on the main screen SHALL be labelled "GST" with the rate used, e.g. "GST (15%)".

#### Scenario: GST label
- **WHEN** GST is on at 15%
- **THEN** the GST line is labelled "GST (15%)"

### Requirement: Calculation with GST
While GST is on, the GST SHALL be the GST rate of the total and the WHT the WHT rate of the total, each rounded to 2 decimal places (half up), and Net SHALL equal Total + GST − WHT. Typing in the Net field SHALL fill in the Total that gives that net.

#### Scenario: Enter the total
- **WHEN** GST is on at 15%, WHT is 6.5%, and the user types "1000" in the Total field
- **THEN** the app shows GST Le 150.00, WHT Le 65.00, Net 1,085.00

#### Scenario: Rounding
- **WHEN** GST is on at 15%, WHT is 6.5%, and the user types "123.45" in the Total field
- **THEN** the app shows GST Le 18.52, WHT Le 8.02, Net 133.95

#### Scenario: Enter the net
- **WHEN** GST is on at 15%, WHT is 6.5%, and the user types "1085" in the Net field
- **THEN** the app shows Total 1,000.00, GST Le 150.00, WHT Le 65.00

#### Scenario: Net needs rounding
- **WHEN** GST is on at 15%, WHT is 6.5%, and the user types "100" in the Net field
- **THEN** the app shows Total 92.17, GST Le 13.83, WHT Le 6.00, and the values reconcile to the cent

### Requirement: GST result too large
When GST would make the calculated Net greater than 999,999,999,999.99, the app SHALL show an error saying the result is too large and SHALL leave the other fields blank.

#### Scenario: Overflow from the total
- **WHEN** GST is on at 99.99%, WHT is 6.5%, and the user types "999999999999.99" in the Total field
- **THEN** an error says the result is too large and the other fields are blank
