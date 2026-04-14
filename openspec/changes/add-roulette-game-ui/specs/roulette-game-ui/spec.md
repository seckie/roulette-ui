## ADDED Requirements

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
