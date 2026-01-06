# Technical Plan: F-3 User Interface

## Architecture Overview

Component-based UI layer that integrates with existing app state management. Settings persist to localStorage via a dedicated SettingsService. The UI renders as HTML/CSS overlays on top of the WebGL canvas, avoiding DOM updates during animation frames for performance.

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser Window                            │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    WebGL Canvas (z: 0)                   │   │
│  │                    (from F-1/F-2)                        │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌─────────┐                              ┌──────────────────┐  │
│  │Settings │                              │  Stats Overlay   │  │
│  │ Panel   │                              │  FPS: 60         │  │
│  │ (z: 10) │                              │  ▓▓▓▒░ bass     │  │
│  │         │                              │  ▓▓▒░░ mid      │  │
│  │ [Sens.] │                              │  ▓▒░░░ treble   │  │
│  │ [Theme] │                              │  (z: 10)        │  │
│  │ [Cycle] │                              └──────────────────┘  │
│  │ [Full]  │                                                    │
│  └─────────┘                                                    │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              Keyboard Shortcuts Tooltip (z: 20)          │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘

Data Flow:
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│ InputHandler│────▶│ SettingsPanel│────▶│ SettingsService │
│ (F-1)       │     │ (new)        │     │ (new)           │
└─────────────┘     └──────────────┘     └────────┬────────┘
                           │                       │
                           ▼                       ▼
                    ┌──────────────┐        ┌───────────┐
                    │VisualizerMgr │        │localStorage│
                    │(F-2 modified)│        └───────────┘
                    └──────────────┘
```

## Technology Stack

| Component | Choice | Rationale |
|-----------|--------|-----------|
| Language | TypeScript | Existing codebase, type safety |
| Build | Vite | Existing tooling from F-1 |
| UI Framework | Vanilla DOM | No framework overhead, < 1ms render |
| Styling | CSS (embedded) | Bundled in single file, dark theme |
| State | Custom observable | Match existing AppState pattern |
| Persistence | localStorage | Browser native, no dependencies |

## Constitutional Compliance

- [x] **CLI-First:** N/A - This is a web UI feature, not a CLI tool
- [x] **Library-First:** SettingsService is reusable, UI components are modular
- [x] **Test-First:** Unit tests for SettingsService, integration tests for UI interactions
- [x] **Deterministic:** All behavior is user-triggered, no random elements
- [x] **Code Before Prompts:** Pure TypeScript logic, no AI prompts

## Data Model

### Entities

```typescript
// User-configurable settings
interface UserSettings {
  sensitivity: number;        // 0.5 - 2.0, default 1.0
  autoCycle: boolean;         // default false
  cycleInterval: number;      // ms, default 30000
  theme: ThemeId;             // default 'default'
  showStats: boolean;         // default false
}

// Color theme definition
type ThemeId = 'default' | 'neon' | 'sunset' | 'ocean' | 'monochrome' | 'fire';

interface ColorTheme {
  id: ThemeId;
  name: string;
  primary: string;            // hex color
  secondary: string;
  accent: string;
  background: string;
}

// Runtime UI state (not persisted)
interface UIState {
  panelOpen: boolean;
  panelTimeout: number | null;
  statsVisible: boolean;
  isFullscreen: boolean;
}

// Extend existing VisualizerInput
type UIInput =
  | { type: 'togglePanel' }
  | { type: 'toggleFullscreen' }
  | { type: 'toggleStats' }
  | { type: 'setSensitivity'; value: number }
  | { type: 'setTheme'; theme: ThemeId }
  | { type: 'setCycleInterval'; interval: number };
```

### Storage Schema

```typescript
// localStorage key: 'music-visualizer-settings'
// Stored as JSON string
const STORAGE_KEY = 'music-visualizer-settings';

const DEFAULT_SETTINGS: UserSettings = {
  sensitivity: 1.0,
  autoCycle: false,
  cycleInterval: 30000,
  theme: 'default',
  showStats: false,
};
```

## API Contracts

### Internal APIs

```typescript
// SettingsService - manages persistence and state
class SettingsService {
  getSettings(): UserSettings;
  updateSettings(partial: Partial<UserSettings>): void;
  subscribe(callback: (settings: UserSettings) => void): () => void;
  reset(): void;
}

// SettingsPanel - UI component
class SettingsPanel {
  constructor(container: HTMLElement, settings: SettingsService);
  show(): void;
  hide(): void;
  isOpen(): boolean;
  dispose(): void;
}

// StatsOverlay - performance display
class StatsOverlay {
  constructor(container: HTMLElement);
  update(fps: number, audioData: AudioData): void;
  show(): void;
  hide(): void;
  dispose(): void;
}

// ThemeManager - applies themes to visualizers
class ThemeManager {
  constructor();
  getTheme(id: ThemeId): ColorTheme;
  getAllThemes(): ColorTheme[];
  applyTheme(visualizers: Visualizer[], theme: ColorTheme): void;
}

// Extended InputHandler - add new shortcuts
class InputHandler {
  // Existing: ArrowLeft, ArrowRight, Space, 1-5
  // New: F (fullscreen), S (settings), H (stats)
}
```

### Integration Points

```typescript
// Extend BaseVisualizer to accept theme colors
abstract class BaseVisualizer {
  setTheme?(theme: ColorTheme): void;
}

// Extend Analyzer to support sensitivity multiplier
class Analyzer {
  setSensitivity(multiplier: number): void;
}
```

## Implementation Strategy

### Phase 1: Foundation

Core infrastructure without UI.

- [ ] Create `SettingsService` with localStorage persistence
- [ ] Define `UserSettings` and `ColorTheme` types in types.ts
- [ ] Create 6 color theme definitions
- [ ] Add sensitivity multiplier to `Analyzer`
- [ ] Add `setTheme` method to `BaseVisualizer`
- [ ] Unit tests for SettingsService

### Phase 2: Core Features

UI components and interactions.

- [ ] Create `SettingsPanel` component with all controls
- [ ] Create `StatsOverlay` component
- [ ] Implement panel show/hide with animation
- [ ] Implement fullscreen toggle via Fullscreen API
- [ ] Add CSS styles (dark theme, animations)
- [ ] Extend `InputHandler` with new shortcuts (F, S, H)

### Phase 3: Integration

Wire everything together.

- [ ] Integrate `SettingsService` into main.ts
- [ ] Connect settings changes to `VisualizerManager`
- [ ] Connect sensitivity to `Analyzer`
- [ ] Connect theme to all visualizers
- [ ] Load settings on startup, persist on change
- [ ] Mobile touch support for panel trigger
- [ ] Integration tests

## File Structure

```
src/
├── types.ts                    # [Modified] Add UserSettings, ColorTheme, UIInput
├── main.ts                     # [Modified] Wire up UI components
├── ui/
│   ├── Overlay.ts              # [Modified] Add stats integration
│   ├── SettingsPanel.ts        # [New] Settings slide-out panel
│   ├── StatsOverlay.ts         # [New] FPS and audio meters
│   └── styles.ts               # [New] Embedded CSS strings
├── state/
│   ├── AppState.ts             # [Existing]
│   └── SettingsService.ts      # [New] Settings persistence
├── themes/
│   └── index.ts                # [New] Theme definitions
├── audio/
│   └── Analyzer.ts             # [Modified] Add setSensitivity
├── input/
│   └── InputHandler.ts         # [Modified] Add F, S, H shortcuts
└── visualizers/
    └── BaseVisualizer.ts       # [Modified] Add setTheme method

tests/
├── unit/
│   ├── SettingsService.test.ts # [New]
│   └── ThemeManager.test.ts    # [New]
└── e2e/
    └── ui-interactions.test.ts # [New]
```

## Risk Assessment

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| UI causes frame drops | High | Medium | Use CSS transforms, avoid layout thrashing, render outside rAF |
| Theme not applied to all visualizers | Medium | Low | Implement setTheme in BaseVisualizer, test each visualizer |
| Mobile touch conflicts with swipe | Medium | Medium | Add touch zone for panel trigger, separate from swipe area |
| localStorage quota exceeded | Low | Low | Settings are tiny (~500 bytes), add try/catch |
| Fullscreen API inconsistencies | Medium | Medium | Use vendor prefixes, graceful fallback |

## Dependencies

### External

- None new (all browser APIs)

### Internal

- `Analyzer` (F-1) - needs sensitivity multiplier
- `BaseVisualizer` (F-2) - needs theme support
- `VisualizerManager` (F-2) - needs cycle interval API
- `InputHandler` (F-1) - needs extended shortcuts
- `AppState` (F-1) - for FPS data

## Migration/Deployment

- [ ] Database migrations needed? **No**
- [ ] Environment variables? **No**
- [ ] Breaking changes? **No** - additive only

The UI is purely additive. Existing keyboard shortcuts (arrows, space, 1-5) continue to work. New shortcuts (F, S, H) are non-conflicting.

## Estimated Complexity

- **New files:** 5 (`SettingsPanel.ts`, `StatsOverlay.ts`, `styles.ts`, `SettingsService.ts`, `themes/index.ts`)
- **Modified files:** 5 (`types.ts`, `main.ts`, `Analyzer.ts`, `InputHandler.ts`, `BaseVisualizer.ts`)
- **Test files:** 3
- **Estimated tasks:** ~15-20
