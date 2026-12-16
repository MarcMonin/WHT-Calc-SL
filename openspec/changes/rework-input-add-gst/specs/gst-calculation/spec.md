## Purpose

Optionally include Sierra Leone GST in a calculation. GST is a percentage of the total, 15% by default or a custom rate, and is taken out of the total alongside WHT.

## ADDED Requirements

### Requirement: GST tick
Below the mode ticks and above the "Calculate" button, the app SHALL show a GST line laid out like the WHT rate line: a tick, the text "Add GST ·", the current GST rate in a rate chip like the WHT one (rate and pencil inside one rounded outline), then the custom marker. The line SHALL have no box around it. When ticked, calculations SHALL include GST; when unticked, they SHALL NOT.

#### Scenario: First launch
- **WHEN** the user opens the app for the first time
- **THEN** the GST line reads "Add GST · 15% ✎" with the tick unticked

#### Scenario: Looks like the WHT rate
- **WHEN** the main screen is shown
- **THEN** the GST rate chip has the same shape, size and pencil as the WHT rate chip, and the only extra control on the GST line is the tick

### Requirement: GST is taken from the total
When GST is included, the GST SHALL be the GST rate applied to the total and SHALL be deducted from the total together with the WHT. In "Total" mode it SHALL be rounded to 2 decimal places (half up), and the rest SHALL be the total minus the WHT minus the GST.

#### Scenario: Combined 21.5%
- **WHEN** the rates are 6.5% WHT and 15% GST, GST is ticked, "Total" is ticked, and the user enters "1000" and presses "Calculate"
- **THEN** the app shows total Le 1,000.00, WHT (6.5%) Le 65.00, GST (15%) Le 150.00, rest Le 785.00

#### Scenario: Rounding
- **WHEN** the rates are 6.5% WHT and 15% GST, GST is ticked, "Total" is ticked, and the user enters "123.45" and presses "Calculate"
- **THEN** the app shows total Le 123.45, WHT Le 8.02, GST Le 18.52, rest Le 96.91

#### Scenario: To pay with GST
- **WHEN** the rates are 6.5% WHT and 15% GST, GST is ticked, "To pay" is ticked, and the user enters "785" and presses "Calculate"
- **THEN** the app shows total Le 1,000.00, WHT Le 65.00, GST Le 150.00, rest Le 785.00

#### Scenario: To pay with GST needs rounding
- **WHEN** the rates are 6.5% WHT and 15% GST, GST is ticked, "To pay" is ticked, and the user enters "100" and presses "Calculate"
- **THEN** the app shows total Le 127.39, WHT Le 8.28, GST Le 19.11, rest Le 100.00

### Requirement: GST line in results
When a result includes GST, the result SHALL show a GST line labelled with the GST rate used (for example "GST (15%)") between the WHT line and the rest. When the result does not include GST, no GST line SHALL be shown.

#### Scenario: No GST line when unticked
- **WHEN** GST is not ticked and the user calculates any valid amount
- **THEN** the result shows total, WHT and rest only

### Requirement: Toggling GST updates the result
When a result is shown and the user ticks or unticks GST, the app SHALL immediately recalculate that result with the same amount and mode, adding or removing the GST, without the user pressing "Calculate".

#### Scenario: Add GST to a shown result
- **WHEN** a "Total" result for Le 1,000.00 at 6.5% is shown without GST and the user ticks GST at 15%
- **THEN** the result immediately shows WHT Le 65.00, GST (15%) Le 150.00, rest Le 785.00

#### Scenario: Remove GST from a shown result
- **WHEN** a "Total" result for Le 1,000.00 at 6.5% is shown with GST at 15% and the user unticks GST
- **THEN** the result immediately shows WHT Le 65.00, rest Le 935.00 and no GST line

#### Scenario: To pay result recalculates the total
- **WHEN** a "To pay" result for rest Le 935.00 at 6.5% is shown without GST and the user ticks GST at 15%
- **THEN** the rest stays Le 935.00 and the total, WHT and GST are recalculated as in "To pay" mode

#### Scenario: Uses the calculated amount
- **WHEN** a result is shown, the user edits the amount field without pressing "Calculate", and then ticks GST
- **THEN** the recalculation uses the amount of the shown result, not the edited field

#### Scenario: No result shown
- **WHEN** no result is shown and the user ticks GST
- **THEN** no result appears until the user presses "Calculate"

### Requirement: Combined rate limit
When GST is included and the WHT rate plus the GST rate is 100% or more, the app SHALL show an error saying WHT and GST together must be under 100% and SHALL NOT show results.

#### Scenario: Rates too high
- **WHEN** the WHT rate is 90%, the GST rate is 15%, GST is ticked, and the user presses "Calculate" with a valid amount
- **THEN** an error says WHT and GST together must be under 100% and no results are shown

#### Scenario: Ticking GST would exceed the limit
- **WHEN** a result is shown at a WHT rate of 90% with GST at 15% unticked, and the user ticks GST
- **THEN** the error is shown and the result is hidden

### Requirement: Change the GST rate
Tapping the GST rate chip SHALL open an inline GST rate editor, as tapping the WHT rate does. The editor SHALL hold a rate field prefilled with the current GST rate, a Save action, a Cancel action, and a "Reset to 15%" action, and SHALL be hidden until the GST rate is tapped. Tapping the GST rate SHALL NOT tick or untick GST.

#### Scenario: Save a new GST rate
- **WHEN** the user taps the GST rate, enters "12.5" and presses Save
- **THEN** the editor closes, the tick reads "Add GST · 12.5%", and the next calculation with GST uses 12.5%

#### Scenario: Cancel
- **WHEN** the user taps the GST rate, changes the field, and presses Cancel
- **THEN** the editor closes and the GST rate is unchanged

#### Scenario: Tapping the rate does not toggle
- **WHEN** GST is unticked and the user taps the GST rate
- **THEN** GST stays unticked

### Requirement: GST rate validation
The app SHALL accept a GST rate greater than 0 and less than 100, with at most 2 decimal places and an optional trailing "%". For any other input it SHALL show an error in the GST editor, keep the editor open, and leave the GST rate unchanged.

#### Scenario: Valid forms
- **WHEN** the user saves "15", "12.5", or "12.5%" as the GST rate
- **THEN** the GST rate becomes 15%, 12.5%, or 12.5% respectively

#### Scenario: Invalid GST rate
- **WHEN** the user saves "", "abc", "0", "100", or "7.125" as the GST rate
- **THEN** an error is shown and the GST rate is unchanged

### Requirement: Reset GST rate
The "Reset to 15%" action SHALL set the GST rate back to 15%, forget any stored custom GST rate, and close the editor.

#### Scenario: Reset
- **WHEN** the GST rate is 12.5% and the user taps the GST rate and presses "Reset to 15%"
- **THEN** the tick reads "Add GST · 15%" and, after reopening the app, the GST rate is still 15%

### Requirement: Custom GST rate is indicated
When the GST rate differs from 15%, the app SHALL mark it as custom next to the GST tick.

#### Scenario: Custom marker
- **WHEN** the GST rate is 12.5%
- **THEN** the GST tick is marked as custom

#### Scenario: No marker at default
- **WHEN** the GST rate is 15%
- **THEN** no custom marker is shown next to the GST tick

### Requirement: GST settings are remembered
The app SHALL keep a custom GST rate and whether GST is ticked on the device, and SHALL restore both after the app is closed and reopened, including offline. If the device cannot store them, they SHALL still apply until the app is closed.

#### Scenario: Reopen with GST ticked
- **WHEN** the user sets the GST rate to 12.5%, ticks GST, and later closes and reopens the app
- **THEN** the tick reads "Add GST · 12.5%" and is ticked

### Requirement: Changing the GST rate clears results
When the GST rate is saved or reset, the app SHALL hide any result currently shown.

#### Scenario: Result cleared
- **WHEN** a result is shown and the user saves a new GST rate
- **THEN** the result is no longer shown
