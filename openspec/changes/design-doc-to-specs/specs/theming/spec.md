# Spec Delta

## Purpose

Defines the light/dark theme behavior: the header toggle, how explicit
choices persist and override the system preference, and how the theme is
applied before first paint to avoid flashing.

## ADDED Requirements

### Requirement: Theme toggle
The header SHALL contain a theme toggle button placed right of the language
selector. Its icon SHALL show the mode the click switches to (moon for dark,
sun for light), with a localized accessible label, a localized hover title
matching the icon, and an exposed pressed state. Its tap target SHALL be at
least 48px.

#### Scenario: Toggling the theme
- **WHEN** a user activates the theme toggle
- **THEN** the theme switches and the icon shows the mode the next click
  would switch to

### Requirement: Explicit choice persistence
An explicit theme choice SHALL be persisted and restored on the next launch,
and SHALL win over the system preference. When storage is unavailable, the
choice SHALL still apply for the session.

#### Scenario: Relaunch after explicit choice
- **GIVEN** a user previously chose the dark theme
- **WHEN** the app relaunches on a system preferring light
- **THEN** the dark theme is applied

### Requirement: System preference default
With no stored choice, the app SHALL follow the system color scheme and keep
tracking it live until the user makes an explicit choice.

#### Scenario: System theme change
- **GIVEN** no explicit choice stored
- **WHEN** the system color scheme changes while the app is open
- **THEN** the app theme follows the new system preference

### Requirement: Pre-paint theme application
The theme SHALL be applied before first paint so no flash of the wrong theme
occurs. Color tokens SHALL switch through a theme attribute on the root
element together with the matching color scheme, and the browser UI theme
color SHALL stay in sync with the active theme.

#### Scenario: Initial page load
- **WHEN** the app is first painted
- **THEN** the correct theme colors and browser theme color are already
  applied, with no visible theme switch
