---
feature: "User Interface"
plan: "./plan.md"
status: "pending"
total_tasks: 17
completed: 0
---

# Tasks: F-3 User Interface

## Legend

- `[T]` - Test required (TDD mandatory - write test FIRST)
- `[P]` - Can run in parallel with other [P] tasks in same group
- `depends: T-X.Y` - Must complete after specified task(s)

## Task Groups

### Group 1: Foundation (Types & Core Services)

- [ ] **T-1.1** Define UI types [P]
  - File: `src/types.ts` (modify)
  - Description: Add `UserSettings`, `ThemeId`, `ColorTheme`, `UIState`, and `UIInput` types. Define `DEFAULT_SETTINGS` constant and `STORAGE_KEY`.

- [ ] **T-1.2** Create theme definitions [P]
  - File: `src/themes/index.ts` (new)
  - Description: Define 6 color themes (default, neon, sunset, ocean, monochrome, fire) with primary, secondary, accent, and background colors.

- [ ] **T-1.3** Create SettingsService [T] (depends: T-1.1)
  - File: `src/state/SettingsService.ts` (new)
  - Test: `tests/unit/SettingsService.test.ts`
  - Description: Observable settings manager with localStorage persistence. Methods: `getSettings()`, `updateSettings()`, `subscribe()`, `reset()`. Handle JSON parse errors gracefully.

- [ ] **T-1.4** Add sensitivity to Analyzer [T] (depends: T-1.1)
  - File: `src/audio/Analyzer.ts` (modify)
  - Test: `tests/unit/Analyzer.test.ts`
  - Description: Add `sensitivity` property (default 1.0) and `setSensitivity(multiplier)` method. Apply multiplier to frequency bands (bass, mid, treble) in `analyze()`.

- [ ] **T-1.5** Add setTheme to BaseVisualizer [P]
  - File: `src/visualizers/BaseVisualizer.ts` (modify)
  - Description: Add optional `setTheme(theme: ColorTheme): void` method to base class. Store `currentTheme` property for subclasses to use.

### Group 2: UI Components

- [ ] **T-2.1** Create CSS styles module [P]
  - File: `src/ui/styles.ts` (new)
  - Description: Export CSS strings for settings panel, stats overlay, and animations. Dark theme, glassmorphism aesthetic. Include slide-in/out transitions using CSS transforms.

- [ ] **T-2.2** Create StatsOverlay component [T] (depends: T-1.1, T-2.1)
  - File: `src/ui/StatsOverlay.ts` (new)
  - Test: `tests/unit/StatsOverlay.test.ts`
  - Description: FPS counter and audio level bars (bass/mid/treble). Methods: `update(fps, audioData)`, `show()`, `hide()`, `dispose()`. Position in top-right corner.

- [ ] **T-2.3** Create SettingsPanel component [T] (depends: T-1.1, T-1.2, T-1.3, T-2.1)
  - File: `src/ui/SettingsPanel.ts` (new)
  - Test: `tests/unit/SettingsPanel.test.ts`
  - Description: Slide-out panel with controls for:
    - Sensitivity slider (0.5x - 2.0x)
    - Visualizer selection (list of 5)
    - Auto-cycle toggle + interval dropdown
    - Theme selector (6 presets)
    - Stats toggle
    - Fullscreen button
  - Auto-hide after 5s inactivity. Methods: `show()`, `hide()`, `isOpen()`, `dispose()`.

- [ ] **T-2.4** Implement fullscreen toggle
  - File: `src/ui/fullscreen.ts` (new)
  - Description: Utility functions `enterFullscreen()`, `exitFullscreen()`, `toggleFullscreen()`, `isFullscreen()`. Handle vendor prefixes (webkit). Add fullscreenchange event listener.

- [ ] **T-2.5** Extend InputHandler with new shortcuts (depends: T-1.1)
  - File: `src/input/InputHandler.ts` (modify)
  - Description: Add keyboard handlers for:
    - `F` - Toggle fullscreen
    - `S` - Toggle settings panel
    - `H` - Toggle stats overlay
  - Emit new `UIInput` events. Ignore when typing in input fields.

### Group 3: Integration

- [ ] **T-3.1** Wire SettingsService into main.ts (depends: T-1.3, T-2.3, T-2.2)
  - File: `src/main.ts` (modify)
  - Description:
    - Instantiate SettingsService and load settings on init
    - Create SettingsPanel and StatsOverlay components
    - Subscribe to settings changes
    - Pass settings to relevant components

- [ ] **T-3.2** Connect settings to VisualizerManager (depends: T-3.1)
  - File: `src/main.ts` (modify)
  - Description: On settings change:
    - Update `autoCycle` state
    - Update `cycleInterval` via `setCycleInterval()`
  - Add visualizer selection callback from panel.

- [ ] **T-3.3** Connect sensitivity to Analyzer (depends: T-1.4, T-3.1)
  - File: `src/main.ts` (modify)
  - Description: Subscribe to settings changes and call `analyzer.setSensitivity(settings.sensitivity)` when sensitivity changes.

- [ ] **T-3.4** Connect themes to visualizers (depends: T-1.2, T-1.5, T-3.1)
  - File: `src/main.ts` (modify)
  - Description: On theme change, iterate through all visualizers and call `setTheme()` on each. Apply to current visualizer immediately.

- [ ] **T-3.5** Implement theme support in visualizers (depends: T-1.5, T-1.2)
  - Files: `src/visualizers/Nebula.ts`, `Aurora.ts`, `DigitalRain.ts`, `GeometricPulse.ts`, `WaveformCanyon.ts` (modify all)
  - Description: Override `setTheme()` in each visualizer to update material colors based on theme. Map theme colors to particle/mesh materials appropriately.

- [ ] **T-3.6** Add mobile touch zone for panel (depends: T-2.3)
  - File: `src/ui/SettingsPanel.ts` (modify)
  - Description: Add invisible touch trigger zone on left edge of screen. Tap to show panel. Ensure it doesn't conflict with swipe gestures for visualizer switching.

- [ ] **T-3.7** Integration tests [T] (depends: T-3.1, T-3.2, T-3.3, T-3.4)
  - File: `tests/e2e/ui-interactions.test.ts` (new)
  - Description: Test complete user flows:
    - Settings persist after reload
    - Keyboard shortcuts work
    - Panel opens/closes correctly
    - Theme changes affect visualizers
    - Sensitivity changes affect audio response

## Dependency Graph

```
T-1.1 ────┬──────────────────────────────> T-2.5
  │       │
  │       ├──> T-1.3 ──┬──> T-2.3 ──┬──> T-3.1 ──┬──> T-3.2
  │       │            │            │            │
  │       │            │            │            ├──> T-3.3
  │       │            │            │            │
  │       └──> T-1.4 ──┼────────────┼────────────┘
  │                    │            │
  └──────────────────> T-2.2 ──────┘

T-1.2 ────┬──> T-2.3
          │
          └──> T-3.4 ──> T-3.5

T-1.5 ────┬──> T-3.4
          │
          └──> T-3.5

T-2.1 ────┬──> T-2.2
          │
          └──> T-2.3

T-2.4 ──────────────────────────────────> (standalone)

T-3.6 ────────────────────────────────────> (depends: T-2.3)

T-3.7 ────────────────────────────────────> (final, depends: T-3.1-T-3.4)
```

## Execution Order

1. **Parallel batch 1:** T-1.1, T-1.2, T-1.5, T-2.1, T-2.4
   - Foundation types, themes, base visualizer extension, CSS, fullscreen

2. **Parallel batch 2:** T-1.3, T-1.4, T-2.5
   - SettingsService, Analyzer sensitivity, InputHandler shortcuts
   - (T-1.3 and T-1.4 depend on T-1.1)

3. **Parallel batch 3:** T-2.2, T-2.3
   - StatsOverlay, SettingsPanel components

4. **Sequential:** T-3.1
   - Main integration (wiring)

5. **Parallel batch 4:** T-3.2, T-3.3, T-3.4, T-3.5, T-3.6
   - Connect all settings to their targets

6. **Final:** T-3.7
   - Integration tests

## Progress Tracking

| Task | Status | Started | Completed | Notes |
|------|--------|---------|-----------|-------|
| T-1.1 | pending | - | - | Types foundation |
| T-1.2 | pending | - | - | 6 color themes |
| T-1.3 | pending | - | - | localStorage persistence |
| T-1.4 | pending | - | - | Audio sensitivity |
| T-1.5 | pending | - | - | Theme interface |
| T-2.1 | pending | - | - | CSS module |
| T-2.2 | pending | - | - | Stats display |
| T-2.3 | pending | - | - | Main settings panel |
| T-2.4 | pending | - | - | Fullscreen API |
| T-2.5 | pending | - | - | New keyboard shortcuts |
| T-3.1 | pending | - | - | Main.ts wiring |
| T-3.2 | pending | - | - | VisualizerManager connection |
| T-3.3 | pending | - | - | Analyzer connection |
| T-3.4 | pending | - | - | Theme application |
| T-3.5 | pending | - | - | Visualizer theme support |
| T-3.6 | pending | - | - | Mobile touch trigger |
| T-3.7 | pending | - | - | E2E tests |

## TDD Reminder

For each task marked [T]:

1. **RED:** Write failing test first
2. **GREEN:** Write minimal implementation to pass
3. **REFACTOR:** Clean up while keeping tests green
4. **VERIFY:** Run full test suite (`bun test`)

**DO NOT proceed to next task until:**
- Current task's tests pass
- Full test suite passes (no regressions)

## Blockers & Issues

[Track any blockers discovered during implementation]

| Task | Issue | Resolution |
|------|-------|------------|
| - | - | - |

## Critical Path

The longest dependency chain determines minimum implementation time:

```
T-1.1 → T-1.3 → T-2.3 → T-3.1 → T-3.7
```

5 sequential tasks on the critical path.

## Parallel Opportunities

- **Batch 1:** 5 tasks can run in parallel (T-1.1, T-1.2, T-1.5, T-2.1, T-2.4)
- **Batch 2:** 3 tasks can run in parallel after T-1.1 completes
- **Batch 4:** 5 tasks can run in parallel after T-3.1 completes

Maximum parallelization reduces effective task count from 17 sequential to ~6 batches.
