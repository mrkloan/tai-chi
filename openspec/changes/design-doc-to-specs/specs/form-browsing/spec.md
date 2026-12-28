# Spec Delta

## Purpose

Defines how users browse the catalog: the homepage form list, the form page
with its header and entry list, deep-linkable form URLs, and the app shell
layout shared by every screen.

## ADDED Requirements

### Requirement: Homepage form list
The homepage SHALL list every form as a card showing its emoji, localized
title, and localized description, with full-width tap targets of at least
48px. While the catalog loads, a localized loading state SHALL be shown; an
empty catalog SHALL show a localized empty state.

#### Scenario: Browsing the homepage
- **WHEN** a user opens the homepage after the catalog loaded
- **THEN** all forms are listed as cards with emoji, title, and description

### Requirement: Deep-linkable form URLs
Every form SHALL have its own URL that survives refresh and deep linking on
static hosting without a server-side SPA fallback.

#### Scenario: Refreshing a form page
- **WHEN** a user refreshes or opens a form URL directly on the static host
- **THEN** the same form page is displayed

### Requirement: Form header
The form page SHALL show a header with the form emoji and localized title,
then classification chips (type with its emoji, families, clubs) between the
title and the description. Each chip SHALL show its category name (type,
family, club) as a hover tooltip.

#### Scenario: Form with all classifications
- **GIVEN** a form with a type, two families, and a club
- **WHEN** the form page is displayed
- **THEN** the chips appear between the title and the description, each with
  its category tooltip

### Requirement: Movement entry rendering
Movement entries SHALL render with the movement's emoji (or its optional
image when present), localized name, optional side in parentheses after the
name, and the form-specific direction.
Movements SHALL be numbered sequentially; hint entries SHALL NOT increment
the numbering.

#### Scenario: Numbering across hints
- **GIVEN** a form with a movement, a hint, then another movement
- **WHEN** the entry list is displayed
- **THEN** the two movements are numbered 1 and 2 and the hint has no number

### Requirement: Hint entry rendering
Hint entries SHALL render as a visually distinct block — lightbulb icon,
italic muted text, no number — interleaved between movements at the position
declared in the data.

#### Scenario: Hint between movements
- **WHEN** a hint entry sits between two movement entries
- **THEN** a distinct hint block appears at that exact position in the list

### Requirement: Unknown form
An unknown form id SHALL show a localized not-found message with a link back
to the homepage form list.

#### Scenario: Bad form id
- **WHEN** a user opens a form URL with an unknown id
- **THEN** the not-found message and a back link are displayed

### Requirement: Back navigation
The form page SHALL provide a link back to the homepage form list with a tap
target of at least 48px.

#### Scenario: Leaving a form
- **WHEN** a user activates the back link on a form page
- **THEN** the homepage form list is displayed

### Requirement: App shell layout
The app SHALL use a mobile-first single-column layout centered with a maximum
width of about 640px. A sticky header SHALL show the localized app title
(linking to the homepage) on the left and the language and theme controls on
the right; the title SHALL truncate on very narrow screens. Interactive tap
targets SHALL be at least 48px.

#### Scenario: Narrow screen
- **WHEN** the app is displayed on a very narrow screen
- **THEN** the layout stays in a single centered column and the header title
  truncates instead of pushing the controls off screen
