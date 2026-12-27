# Spec Delta

## Purpose

Defines the optional per-form demonstration videos: click-to-load facades
with lazy thumbnails, presented as a single embed or a carousel, shown only
while online, with no video player loaded until the user asks for it.

## ADDED Requirements

### Requirement: Conditional display
Video content SHALL appear on a form page only when the form declares at
least one YouTube video id AND the user is online. It SHALL be rendered
between the form header and the entry list.

#### Scenario: Form without videos
- **WHEN** a form declares no video ids
- **THEN** no video content is displayed, online or offline

#### Scenario: Offline user
- **GIVEN** a form that declares video ids
- **WHEN** the user is offline
- **THEN** no video content is displayed and the rest of the page is
  unaffected

### Requirement: Single video and carousel presentation
A form with exactly one video SHALL render a single facade without carousel
controls. A form with several videos SHALL render a horizontally scrollable
carousel with snap points, one video visible at a time, previous/next
controls with localized accessible labels and tap targets of at least 48px,
a position indicator, and keyboard arrow navigation.

#### Scenario: Multiple videos
- **GIVEN** a form with three video ids
- **WHEN** the form page is displayed online
- **THEN** a carousel shows one video at a time with controls and a "1 / 3"
  position indicator

### Requirement: Click-to-load facade
Before activation, each video SHALL show a facade with a lazy-loaded
thumbnail, a play control, and a localized label. No video player iframe or
player script SHALL load until the user activates the play control.

#### Scenario: Initial render
- **WHEN** a form page with videos is displayed while online
- **THEN** only facades are shown and no video player has been loaded

### Requirement: Third-party request limitation
Before activation, the only third-party request SHALL be the thumbnail image
from the video thumbnail host, loaded lazily with a no-referrer policy. The
video player SHALL load only on activation, from YouTube's privacy-enhanced
host.

#### Scenario: Requests before activation
- **WHEN** a facade is displayed but not activated
- **THEN** only its thumbnail image has been requested and no player request
  has been made

### Requirement: Playback on demand
Activating the play control SHALL load the video through YouTube's
privacy-enhanced host with autoplay. Players and controls SHALL carry
localized accessible labels, including the video position when a form has
several videos.

#### Scenario: Starting playback
- **WHEN** a user activates the play control
- **THEN** the video player loads from the privacy-enhanced YouTube host and
  starts playing

### Requirement: Inactive videos stop
In a carousel, a video that is no longer the current slide SHALL stop
playback and return to its facade.

#### Scenario: Scrolling away from a playing video
- **GIVEN** a playing video in a carousel
- **WHEN** the user navigates to another slide
- **THEN** the previous video stops and its facade is shown again

### Requirement: Connectivity changes
Video content SHALL react to connectivity changes: going offline SHALL remove
it without affecting the rest of the form page.

#### Scenario: Connection lost while browsing
- **GIVEN** a form page showing video content
- **WHEN** the device goes offline
- **THEN** the video content disappears and the entry list remains usable
