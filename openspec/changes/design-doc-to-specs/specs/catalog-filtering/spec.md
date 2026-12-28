# Spec Delta

## Purpose

Defines the homepage filter bar: how users narrow the form list by type,
family, and club, how selections combine, and how filter state persists
across launches.

## ADDED Requirements

### Requirement: Filter groups
The homepage SHALL show a filter bar above the form list with three compact
dropdowns on a single row: type, family, and club. Each group's label SHALL
be localized.

#### Scenario: Filter bar display
- **WHEN** the homepage is displayed with a non-empty catalog
- **THEN** the three filter dropdowns appear on a single row above the list

### Requirement: Multi-select interaction
Each dropdown SHALL open a multi-select option list: options stay checked and
the list stays open while toggling, and the dropdown button SHALL show the
number of selected values when at least one is selected. Tap targets SHALL be
at least 48px.

#### Scenario: Toggling several options
- **WHEN** a user toggles several options in one dropdown
- **THEN** the list remains open, checked options remain checked, and the
  button shows the updated selected count

### Requirement: Filter match semantics
A form SHALL be displayed when it matches every group that has at least one
selected value (AND across groups, OR within a group). A group with no
selection SHALL be ignored.

#### Scenario: Combined filters
- **GIVEN** a selected type and a selected family
- **WHEN** the list is filtered
- **THEN** only forms matching both the type AND the family are displayed

#### Scenario: No selection
- **WHEN** all groups have no selected value
- **THEN** all forms are displayed

### Requirement: Empty result state
When no form matches the current selection, a localized empty state SHALL be
shown instead of the list.

#### Scenario: No matching form
- **WHEN** the selection matches no form
- **THEN** the localized no-match message is displayed

### Requirement: Filter persistence
The filter selection SHALL be persisted and restored on the next launch.
Stored keys that are no longer in the vocabularies SHALL be dropped. The
filter state SHALL NOT be part of the URL.

#### Scenario: Relaunch with stored filters
- **GIVEN** a previously stored selection containing a removed key
- **WHEN** the app relaunches
- **THEN** the valid stored keys are restored and the removed key is dropped

### Requirement: Storage failure tolerance
When storage is unavailable or corrupted, filtering SHALL start with no
selection and remain usable for the session.

#### Scenario: Corrupted stored state
- **WHEN** the stored filter state cannot be read or parsed
- **THEN** the app starts with no filters and the user can still filter
