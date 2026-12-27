# Spec Delta

## Purpose

Defines the static JSON data contract for the Taï Chi forms catalog: the forms
and movements documents, their entry structure, and how data keys and
localized strings are interpreted, so data editors and the app share one
validated vocabulary.

## ADDED Requirements

### Requirement: Static catalog documents
The catalog SHALL be declared in two static JSON documents — a forms
document and a movements vocabulary document — fetched at runtime. The app
SHALL NOT require a backend or user accounts.

#### Scenario: Catalog load
- **WHEN** the app starts
- **THEN** both JSON documents are fetched and the catalog is available

### Requirement: Movement vocabulary entries
Each movement in the vocabulary document SHALL have an id, a localized name,
and an emoji. An optional image path MAY replace the emoji when present.

#### Scenario: Movement without image
- **WHEN** a movement has no image path
- **THEN** its emoji is used as its visual identifier

### Requirement: Form structure
Each form SHALL have an id, a localized title, a localized description, an
emoji, a type key, a non-empty list of family keys, and a list of entries.
A form MAY declare optional club keys and an optional list of YouTube video
ids. The legacy singular video id field SHALL still be accepted at load time
and normalized into the list for backward compatibility.

#### Scenario: Minimal form
- **WHEN** a form declares only the required fields
- **THEN** it renders without clubs and without videos

#### Scenario: Legacy single video id
- **GIVEN** a form declaring the legacy singular video id field
- **WHEN** the catalog is loaded
- **THEN** the form is treated as having exactly one video

### Requirement: Movement and hint entries
The entries list of a form SHALL contain movement entries and hint entries,
discriminated structurally: an entry with a `movementId` field is a movement
entry carrying a direction key and an optional side key; an entry with a
`hint` field is a hint carrying a localized free-form text. The list SHALL
keep its existing field name so existing forms need no migration.

#### Scenario: Interleaved entries
- **GIVEN** a form whose entries alternate movements and hints
- **WHEN** the form data is read
- **THEN** each entry is interpreted according to the field it carries, in
  the declared order

### Requirement: Direction and side keys
The direction SHALL live on the form's movement entry, not on the movement
itself, so the same movement can face different directions in different
forms. Directions SHALL use the closed key vocabulary `north`, `south`,
`east`, `west`, `north-east`, `north-west`, `south-east`, `south-west`.
The optional side SHALL be the key `left` or `right`.

#### Scenario: Same movement, different directions
- **GIVEN** two forms referencing the same movement
- **WHEN** their entries declare different direction keys
- **THEN** each form displays its own direction for that movement

### Requirement: Classification keys
Form classification SHALL use closed key vocabularies: a single type key
(`qi-gong`, `fists`, `sword`, `staff`, `fan`), each type carrying its own
emoji; family keys (`yang`, `chen`); and optional club keys (currently
`efmie`).

#### Scenario: Typed form
- **WHEN** a form declares type `sword` and family `chen`
- **THEN** its classification resolves to the sword type emoji and the Chen
  family label

### Requirement: Localized content strings
Every user-facing string in the data (form titles and descriptions, movement
names, hint texts) SHALL be a record keyed by locale code, so a missing
translation never breaks the UI.

#### Scenario: Partially translated form
- **GIVEN** a form whose description lacks the active locale
- **WHEN** the description is displayed
- **THEN** a fallback translation is shown instead of an empty string

### Requirement: Unknown key warnings
The catalog loader SHALL warn about unknown movement ids and unknown
direction, side, type, family, and club keys so data editors notice typos.
An untranslated key SHALL be displayed raw as a last resort.

#### Scenario: Typo in a direction key
- **WHEN** a form entry uses a direction key outside the closed vocabulary
- **THEN** a warning is emitted and the raw key is displayed

### Requirement: Catalog load failures
When a catalog document is missing or malformed, the app SHALL show a
localized error state with a retry action instead of the catalog.

#### Scenario: Malformed document
- **WHEN** a catalog document is not a JSON array
- **THEN** a localized error message and a retry button are shown
