## MODIFIED Requirements

### Requirement: Works offline
After the app has been opened once with a connection, it SHALL load and calculate with no network connection.

#### Scenario: Offline launch
- **WHEN** the phone is in airplane mode and the user opens the installed app
- **THEN** the calculator loads and typing in the Total or the Net field fills in the other fields

### Requirement: Phone-friendly layout
The app SHALL fit a phone screen 360 px wide without horizontal scrolling, and its buttons and input fields SHALL be at least 48 px tall.

#### Scenario: Small phone
- **WHEN** the app is opened on a 360 px wide screen with GST on and the largest amounts shown
- **THEN** the hint, all fields, and the Clear button are visible without horizontal scrolling
