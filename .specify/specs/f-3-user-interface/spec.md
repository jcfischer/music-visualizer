# Specification: F-3 User Interface

## Overview

A minimal, non-intrusive control panel and settings interface for the music visualizer. The UI should enhance the party experience without distracting from the visuals, providing controls for visualizer settings, audio sensitivity, fullscreen mode, and auto-cycle configuration.

## User Scenarios

### US-1: Adjusting Audio Sensitivity
**Given** the visualizer is running
**When** the user wants to adjust how responsive the visuals are to the music
**Then** they can access a sensitivity slider without interrupting the visualization
**And** changes take effect immediately in real-time

### US-2: Entering Fullscreen Mode
**Given** the user is viewing the visualizer
**When** they want an immersive experience (e.g., projecting at a party)
**Then** they can enter fullscreen mode with a single click or keypress
**And** all UI elements are hidden or minimally visible

### US-3: Configuring Auto-Cycle
**Given** auto-cycle mode is available
**When** the user wants to change the cycle interval
**Then** they can adjust the timing (e.g., 15s, 30s, 60s, 2min)
**And** can enable/disable auto-cycle from the UI

### US-4: Accessing Settings Panel
**Given** the visualizer is running
**When** the user moves their mouse or taps the screen
**Then** a minimal settings panel fades in
**And** the panel auto-hides after a period of inactivity

### US-5: Quick Visualizer Selection
**Given** the user wants to choose a specific visualizer
**When** they open the visualizer menu
**Then** they see thumbnails or names of all available visualizers
**And** can select one directly without cycling through

### US-6: Mobile Touch Controls
**Given** the user is on a mobile device
**When** they want to access controls
**Then** touch-friendly buttons appear
**And** the interface adapts to the smaller screen

### US-7: Hiding All UI Elements
**Given** the user wants a completely clean visual experience
**When** they press a "hide UI" button or keyboard shortcut (H)
**Then** all UI elements disappear completely
**And** a subtle indicator shows how to bring them back

## Functional Requirements

### FR-1: Settings Panel
The application MUST provide a collapsible settings panel with:
- Audio sensitivity slider (0.5x - 2.0x, default 1.0x)
- Auto-cycle toggle with interval selector
- Visualizer quick-select list
- Fullscreen toggle button
- Hide UI button

### FR-2: Panel Behavior
The settings panel MUST:
- Auto-show when mouse moves or screen is tapped
- Auto-hide after 3 seconds of inactivity
- Be positioned to not obstruct the center of the visualization
- Use semi-transparent dark background for readability

### FR-3: Fullscreen Mode
The application MUST support fullscreen:
- Button in settings panel
- Keyboard shortcut: F key
- Exit with Escape or clicking fullscreen button again
- Works on all modern browsers

### FR-4: Audio Sensitivity Control
The sensitivity slider MUST:
- Scale audio analysis values by the selected multiplier
- Have preset stops at 0.5x, 1.0x, 1.5x, 2.0x
- Show current value
- Apply changes immediately without restart

### FR-5: Auto-Cycle Configuration
The auto-cycle controls MUST include:
- On/Off toggle (synced with Space key)
- Interval selector: 15s, 30s, 60s, 2min
- Visual indicator when auto-cycle is active

### FR-6: Visualizer Quick-Select
The UI MUST provide:
- List of all visualizer names
- Current visualizer highlighted
- Click/tap to switch immediately
- Smooth transition when switching

### FR-7: Keyboard Shortcuts Display
The UI SHOULD show available keyboard shortcuts:
- F: Fullscreen
- H: Hide/Show UI
- Space: Toggle auto-cycle
- Arrow keys: Navigate visualizers
- 1-5: Direct select visualizers

### FR-8: Mobile Responsiveness
On mobile/touch devices:
- Settings panel MUST adapt to screen size
- Touch targets MUST be at least 44x44px
- Swipe gestures MUST continue to work
- Panel position adjusts for thumb accessibility

### FR-9: Performance Indicator (Optional)
The UI MAY show:
- Current FPS (toggle-able, off by default)
- Audio input level meter

## Non-Functional Requirements

### NFR-1: Visual Design
- UI MUST use a minimal, dark theme
- Semi-transparent backgrounds (rgba(0,0,0,0.6))
- Subtle blur effect if performance allows
- Smooth fade transitions (0.3s)
- No sharp edges - use rounded corners

### NFR-2: Non-Intrusive
- UI elements MUST NOT block the center of the screen
- Panel should be positioned in a corner (bottom-right default)
- Total UI footprint < 25% of screen when visible

### NFR-3: Performance Impact
- UI rendering MUST NOT impact visualizer FPS
- Settings panel uses CSS transitions, not JS animations
- Lazy render controls only when panel is visible

### NFR-4: Accessibility
- All interactive elements MUST be keyboard accessible
- Focus states MUST be visible
- Sufficient color contrast for text

### NFR-5: State Persistence
- Settings SHOULD persist in localStorage
- Sensitivity, auto-cycle preference, interval saved
- Settings restored on page reload

## UI Layout

```
┌────────────────────────────────────────────────────┐
│                                                    │
│                   [VISUALIZER]                     │
│                                                    │
│                                                    │
│                                                    │
│                                                    │
│                                                    │
│  ┌──────────────────────────────────────────────┐  │
│  │  ← → Switch  •  Space Auto-cycle  •  F Full  │  │ <- Control hint (fades)
│  └──────────────────────────────────────────────┘  │
│                                                    │
│                   [ Nebula ]                       │ <- Visualizer label
│                                                    │
│                               ┌─────────────────┐  │
│                               │ ⚙ Settings      │  │ <- Settings panel
│                               │ ─────────────── │  │    (bottom-right)
│                               │ Sensitivity [━━]│  │
│                               │ Auto-cycle ○ 30s│  │
│                               │ ─────────────── │  │
│                               │ ▸ Nebula       ✓│  │
│                               │   Aurora        │  │
│                               │   Digital Rain  │  │
│                               │   Geometric     │  │
│                               │   Waveform      │  │
│                               │ ─────────────── │  │
│                               │ [⛶] [H] [?]     │  │
│                               └─────────────────┘  │
└────────────────────────────────────────────────────┘
```

## Technical Constraints

- Pure CSS for animations/transitions
- No additional UI framework (vanilla TypeScript)
- LocalStorage for persistence
- Fullscreen API for browser fullscreen
- Touch events for mobile support

## Out of Scope

- User accounts/preferences sync
- Theme customization
- Custom color picker
- Advanced audio settings (bass/treble EQ)
- Screenshot/recording functionality
- Social sharing buttons

## Success Criteria

- [ ] Settings panel accessible via mouse/touch
- [ ] Auto-hide/show behavior works correctly
- [ ] Audio sensitivity slider functional
- [ ] Auto-cycle toggle and interval selector work
- [ ] Fullscreen mode works (F key + button)
- [ ] Hide UI works (H key + button)
- [ ] All visualizers selectable from panel
- [ ] Mobile-responsive layout
- [ ] Settings persist in localStorage
- [ ] UI does not impact visualizer performance
