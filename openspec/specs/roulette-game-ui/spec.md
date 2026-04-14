# roulette-game-ui

## Purpose

Provide a configurable, client-side roulette UI where users supply wheel items via a text form, spin with a Start button, and see a randomly selected item emphasized after an auto-stopping ~5 second rotation.

## Requirements

### Requirement: Configurable wheel items from user input
The system SHALL allow the user to configure the roulette wheel's segments by entering arbitrary labels into a text-field form before spinning. The user MAY enter any number of items (two or more), and each entered item SHALL become one labeled segment on the wheel.

#### Scenario: User enters multiple custom items
- **WHEN** the user types three or more distinct lines of text into the items form and initiates a spin
- **THEN** the wheel SHALL render exactly one segment per entered item, in the order entered, with each segment labeled with its text

#### Scenario: Items update between spins
- **WHEN** the user edits the items form after a completed spin and initiates a new spin
- **THEN** the wheel SHALL be re-rendered to reflect the new item set before spinning, discarding the previous segment configuration

#### Scenario: Form accepts a single item
- **WHEN** the user enters only one item and initiates a spin
- **THEN** the system SHALL reject the spin and surface a message that at least two items are required

### Requirement: Default items when form is empty
The system SHALL populate the wheel with the four default items `A`, `B`, `C`, and `D` whenever the user initiates a spin with an empty items form (no non-whitespace input).

#### Scenario: Spin initiated with empty form
- **WHEN** the user clicks the Start button without entering any items
- **THEN** the wheel SHALL display exactly four segments labeled `A`, `B`, `C`, `D` in that order and the spin SHALL proceed

#### Scenario: Spin initiated with whitespace-only input
- **WHEN** the user's form input contains only whitespace characters (spaces, tabs, newlines)
- **THEN** the system SHALL treat the input as empty and apply the default four items `A`, `B`, `C`, `D`

### Requirement: Sanitize user-supplied item input
The system SHALL sanitize every item parsed from the textarea before rendering it on the wheel, in the result area, or anywhere else in the DOM. Sanitization SHALL prevent HTML/script injection, normalize unsafe whitespace, and bound label length so that no user input can break the layout or execute code.

#### Scenario: HTML and script content is rendered as inert text
- **WHEN** the user enters an item containing HTML tags or script syntax (e.g., `<img src=x onerror=alert(1)>` or `<script>alert(1)</script>`)
- **THEN** the item SHALL be rendered as literal text on the wheel and in the result area, with no tag interpreted as markup and no script executed

#### Scenario: Control characters and zero-width characters are stripped
- **WHEN** an item contains control characters (U+0000–U+001F except newline/tab, U+007F) or zero-width characters (U+200B, U+200C, U+200D, U+FEFF)
- **THEN** those characters SHALL be removed from the item before it is added to the wheel's segment list

#### Scenario: Internal whitespace is collapsed and label length is bounded
- **WHEN** an item contains runs of whitespace or exceeds 64 Unicode code points after trimming
- **THEN** consecutive whitespace SHALL be collapsed to a single space and the label SHALL be truncated to 64 code points with an ellipsis (`…`) appended if truncation occurred

#### Scenario: Sanitized duplicates are deduplicated by value
- **WHEN** two or more entered lines reduce to the same sanitized label
- **THEN** only the first occurrence SHALL be kept as a wheel segment, preserving input order

### Requirement: Start button spins the wheel with ~5s auto-stop
The system SHALL provide a Start button that, when clicked, begins rotating the wheel and automatically eases it to a stop after approximately 5 seconds (target 5.0 s, acceptable range 4.5–5.5 s). The final resting segment SHALL be selected uniformly at random from the current segments and the wheel's visual orientation SHALL align with that selection at stop.

#### Scenario: Clicking Start starts rotation
- **WHEN** the user clicks the Start button while the wheel is idle
- **THEN** the wheel SHALL begin a continuous rotation animation and the Start button SHALL become disabled for the duration of the spin

#### Scenario: Wheel stops automatically after ~5 seconds
- **WHEN** the wheel has been spinning after a Start click
- **THEN** the rotation SHALL decelerate and come to a complete stop between 4.5 and 5.5 seconds after the click, with the selected segment aligned under the pointer

#### Scenario: Selection is uniformly random
- **WHEN** a spin is initiated
- **THEN** each segment SHALL have equal probability of being the selected segment, independent of previous spins

#### Scenario: Start is ignored while spinning
- **WHEN** the user clicks the Start button while a spin is already in progress
- **THEN** the system SHALL ignore the click and the ongoing spin SHALL continue uninterrupted

### Requirement: Highlight animation after stop
After the wheel stops, the system SHALL play a highlight animation on the selected segment that visibly draws the user's attention (e.g., pulsing scale, color emphasis, or glow) and SHALL display the selected item's label in a result area.

#### Scenario: Selected segment is highlighted after stop
- **WHEN** the wheel finishes decelerating and comes to rest
- **THEN** the selected segment SHALL play a highlight animation lasting at least 800 ms, and the selected item's label SHALL appear in the result area

#### Scenario: UI returns to ready state after highlight
- **WHEN** the highlight animation completes
- **THEN** the Start button SHALL be re-enabled so the user can spin again, and the items form SHALL be editable again
