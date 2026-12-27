# Spec Delta

## Purpose

Defines the app's multilingual behavior: supported locales, the language
selector, locale persistence, and how UI messages and data-driven content
strings resolve and fall back so a missing translation never breaks the UI.

## ADDED Requirements

### Requirement: Supported locales
The app SHALL support `fr-FR` (default), `en-GB`, `zh-CN` (standard
Mandarin), and `uk-UA`.

#### Scenario: First launch
- **WHEN** a user launches the app with no stored locale preference
- **THEN** the default locale `fr-FR` is active

### Requirement: Language selector
The header SHALL contain a single dropdown language selector. Each option
SHALL show only the locale's flag emoji, with the native language name kept
as the option's accessible label and title. The selector SHALL show the
active locale's flag, carry a localized accessible label, and have a tap
target of at least 48px.

#### Scenario: Choosing a language
- **WHEN** a user opens the selector and picks another locale
- **THEN** the app switches to that locale and the selector shows its flag

### Requirement: Locale persistence
An explicit locale choice SHALL be persisted and restored on the next
launch. When storage is unavailable, the choice SHALL still apply for the
session.

#### Scenario: Relaunch after explicit choice
- **GIVEN** a user previously chose `uk-UA`
- **WHEN** the app relaunches
- **THEN** `uk-UA` is active without any new choice

### Requirement: Document metadata
The document language attribute and the document title SHALL follow the
active locale, and the header title SHALL show the localized short app name.

#### Scenario: Locale change
- **WHEN** the active locale changes
- **THEN** the document language, document title, and header title update to
  the new locale

### Requirement: UI message resolution
Every locale SHALL define every UI message key, checked at compile time.
Resolving a UI message SHALL use the active locale, fall back to `fr-FR`,
then to the raw key.

#### Scenario: Missing translation
- **GIVEN** a message key absent from the active locale dictionary
- **WHEN** the message is resolved
- **THEN** the `fr-FR` translation is used, or the raw key as a last resort

### Requirement: Content string resolution
Localized content strings in the data SHALL resolve in the order: active
locale, then `fr-FR`, then the first available translation.

#### Scenario: Missing content translation
- **GIVEN** a movement name translated only in `en-GB` and `fr-FR`
- **WHEN** the active locale is `zh-CN`
- **THEN** the `fr-FR` name is displayed

### Requirement: Data-driven key labels
Direction, side, type, family, and club keys SHALL be translated through UI
messages; an untranslated key SHALL be displayed raw as a last resort.

#### Scenario: Untranslated key
- **WHEN** a data key has no message in any locale
- **THEN** the raw key itself is displayed

### Requirement: Adding a locale
Adding a locale SHALL require registering its code, flag, and native label;
providing a complete UI message dictionary; and adding its translations to
the JSON data. Content missing in the new locale SHALL fall back per the
content string resolution order.

#### Scenario: New locale with partial data
- **WHEN** a new locale is registered with a complete dictionary but
  partially translated data
- **THEN** UI messages render in the new locale and untranslated content
  falls back without breaking
