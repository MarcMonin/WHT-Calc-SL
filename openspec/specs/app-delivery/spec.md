# app-delivery Specification

## Purpose

Define how the WHT calculator reaches people and runs on their phones: shared by a link without an app store, installed to the Android home screen, small to download, and usable offline.

## Requirements

### Requirement: Shareable without an app store
The app SHALL be reachable from a single HTTPS link that can be shared by any messaging app, and SHALL NOT require an app store, an account, or sign-in.

#### Scenario: Open from a shared link
- **WHEN** someone opens the shared link in Chrome on Android
- **THEN** the calculator loads and is ready to use with no sign-in

### Requirement: Installable on Android
The app SHALL be installable to the Android home screen from the browser, and once installed SHALL launch full-screen with its own name and icon.

#### Scenario: Add to home screen
- **WHEN** the user picks "Install app" or "Add to Home screen" in Chrome on Android
- **THEN** a "WHT Calc" icon appears on the home screen

#### Scenario: Launch as an app
- **WHEN** the user taps the home screen icon
- **THEN** the calculator opens full-screen without the browser address bar

### Requirement: Works offline
After the app has been opened once with a connection, it SHALL load and calculate with no network connection.

#### Scenario: Offline launch
- **WHEN** the phone is in airplane mode and the user opens the installed app
- **THEN** the calculator loads and both buttons produce results

### Requirement: Lightweight
The full app download SHALL be at most 100 KB in total, and the app SHALL make no network requests other than loading its own files.

#### Scenario: Download size
- **WHEN** the app is loaded for the first time
- **THEN** the total size of all files transferred is 100 KB or less

#### Scenario: No third-party requests
- **WHEN** the app is loaded and used
- **THEN** no requests are made to any domain other than the one hosting the app

### Requirement: Phone-friendly layout
The app SHALL fit a phone screen 360 px wide without horizontal scrolling, and its buttons SHALL be at least 48 px tall.

#### Scenario: Small phone
- **WHEN** the app is opened on a 360 px wide screen
- **THEN** the amount field, both buttons, and all three results are visible without horizontal scrolling
