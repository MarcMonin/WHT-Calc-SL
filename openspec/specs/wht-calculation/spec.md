# wht-calculation Specification

## Purpose

Calculate Sierra Leone withholding tax (WHT) at a 6.5% default rate, or a custom rate the user sets, in both directions: taking the tax out of a total to get the tax and the rest, or adding tax to a known rest to get the tax and the total.

## Requirements

### Requirement: Fixed WHT rate
The calculator SHALL use a fixed withholding tax rate of 6.5% for every calculation. The rate SHALL be shown on screen and SHALL NOT be editable by the user.

#### Scenario: Rate is visible
- **WHEN** the user opens the app
- **THEN** the screen shows the rate as "6.5%"

#### Scenario: Rate cannot be changed
- **WHEN** the user looks for a way to change the rate
- **THEN** no control to edit the rate is offered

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

### Requirement: Calculate from total
When the user presses the "From total" button, the app SHALL treat the amount as the total, SHALL compute the cut as 6.5% of the total rounded to 2 decimal places (half up), and SHALL compute the rest as total minus cut.

#### Scenario: Round amount
- **WHEN** the user enters "1000" and presses "From total"
- **THEN** the app shows total Le 1,000.00, cut Le 65.00, rest Le 935.00

#### Scenario: Cut needs rounding
- **WHEN** the user enters "123.45" and presses "From total"
- **THEN** the app shows total Le 123.45, cut Le 8.02, rest Le 115.43

### Requirement: Calculate from rest
When the user presses the "From rest" button, the app SHALL treat the amount as the rest left after the cut, SHALL compute the total as rest ÷ 0.935 rounded to 2 decimal places (half up), and SHALL compute the cut as total minus rest.

#### Scenario: Round amount
- **WHEN** the user enters "935" and presses "From rest"
- **THEN** the app shows total Le 1,000.00, cut Le 65.00, rest Le 935.00

#### Scenario: Total needs rounding
- **WHEN** the user enters "100" and presses "From rest"
- **THEN** the app shows total Le 106.95, cut Le 6.95, rest Le 100.00

### Requirement: Results add up exactly
For every result, the cut plus the rest SHALL equal the total exactly at 2 decimal places, with no floating-point error in any displayed value.

#### Scenario: Displayed values reconcile
- **WHEN** any valid amount is calculated with either button
- **THEN** the displayed cut plus the displayed rest equals the displayed total to the cent

### Requirement: Result display
The app SHALL show the total, the cut, and the rest together, each in Leones with a "Le" prefix, thousands separators, and exactly 2 decimal places, and SHALL indicate which button produced the result.

#### Scenario: Large amount formatting
- **WHEN** the user enters "2500000" and presses "From total"
- **THEN** the app shows total Le 2,500,000.00, cut Le 162,500.00, rest Le 2,337,500.00, labelled as calculated from total

#### Scenario: New calculation replaces the old one
- **WHEN** a result is shown and the user presses the other button
- **THEN** the previous result is replaced by the new one and the label shows the new direction
