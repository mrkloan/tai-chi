# Spec Delta

## Purpose

Defines the offline behavior of the app: full precaching of the app shell and
catalog data so the forms remain browsable without connectivity, automatic
updates, and graceful degradation of the only online-dependent feature.

## ADDED Requirements

### Requirement: Full precache
A service worker SHALL precache the entire app — shell, JSON catalog data,
and icons — so the whole catalog is available offline after one online
visit.

#### Scenario: Offline after first visit
- **GIVEN** a user loaded the app once while online
- **WHEN** the device goes offline and the app is reopened
- **THEN** the app shell and the full catalog load from the cache

### Requirement: Offline browsing
Browsing, filtering, and reading forms SHALL work fully offline. The only
online-dependent feature SHALL be the video content (facades and their
thumbnails), which SHALL degrade gracefully without breaking the rest of the
page.

#### Scenario: Reading a form offline
- **WHEN** a user opens a form page while offline
- **THEN** the header, entries, and hints display normally and no video
  content is shown

### Requirement: Automatic updates
Downloaded updates SHALL be applied automatically on the next launch without
user intervention.

#### Scenario: New version deployed
- **GIVEN** a new version of the app has been deployed
- **WHEN** the user next launches the app online
- **THEN** the new version is picked up automatically

### Requirement: No webfont dependency
The app SHALL use a system font stack with no webfont downloads, so text
renders immediately and identically offline.

#### Scenario: First offline render
- **WHEN** the app renders for the first time while offline
- **THEN** all text displays in the system font without any font download
