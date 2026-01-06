# Implementation Tasks: F-1 Core Foundation

## Overview

These tasks implement the core foundation for the music visualizer, establishing the project structure, audio pipeline, and rendering infrastructure.

---

## Task 1: Project Initialization

**Priority:** P0 (Critical)
**Estimated Complexity:** Low

### Description
Initialize a new Vite + TypeScript project with Three.js for the music visualizer.

### Acceptance Criteria
- [ ] Vite project created with TypeScript template
- [ ] Three.js installed and configured
- [ ] TypeScript strict mode enabled
- [ ] Build produces single HTML file with inlined assets
- [ ] Dev server works with hot reload

### Implementation Steps
1. Create project: `bun create vite music-visualizer --template vanilla-ts`
2. Install Three.js: `bun add three && bun add -d @types/three`
3. Configure vite.config.ts for single-file output
4. Update tsconfig.json for strict mode
5. Verify `bun run dev` and `bun run build` work

### Files to Create/Modify
- `package.json`
- `vite.config.ts`
- `tsconfig.json`
- `index.html`
- `src/main.ts`

---

## Task 2: Audio Engine Setup

**Priority:** P0 (Critical)
**Estimated Complexity:** Medium

### Description
Implement the Web Audio API integration for microphone capture and FFT analysis.

### Acceptance Criteria
- [ ] Microphone permission request flow works
- [ ] AudioContext created with AnalyserNode
- [ ] FFT frequency data extracted
- [ ] Volume (RMS) calculated
- [ ] Frequency bands (bass/mid/treble) extracted
- [ ] Works in Chrome, Firefox, Safari

### Implementation Steps
1. Create `src/audio/AudioEngine.ts` class
2. Implement `requestMicrophoneAccess()` method
3. Create AnalyserNode with configurable FFT size
4. Implement `getAudioData()` method returning AudioData interface
5. Add error handling for denied permissions and missing hardware

### Files to Create/Modify
- `src/audio/AudioEngine.ts`
- `src/audio/Analyzer.ts`
- `src/types.ts`

### Code Reference
```typescript
// AudioEngine.ts skeleton
export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private stream: MediaStream | null = null;

  async requestMicrophoneAccess(): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // ... setup
  }

  getAudioData(): AudioData {
    // ... FFT extraction
  }
}
```

---

## Task 3: Three.js Renderer Setup

**Priority:** P0 (Critical)
**Estimated Complexity:** Medium

### Description
Initialize Three.js with a fullscreen WebGL canvas that handles window resizing.

### Acceptance Criteria
- [ ] Canvas fills viewport (100vw x 100vh)
- [ ] WebGL 2.0 renderer created
- [ ] Scene and perspective camera configured
- [ ] Resize listener updates canvas and camera
- [ ] Render loop runs at 60fps
- [ ] Basic placeholder geometry visible

### Implementation Steps
1. Create `src/renderer/Renderer.ts` class
2. Initialize THREE.WebGLRenderer with canvas
3. Create Scene and PerspectiveCamera
4. Implement resize handler
5. Add basic geometry (e.g., wireframe cube) for testing
6. Setup requestAnimationFrame render loop

### Files to Create/Modify
- `src/renderer/Renderer.ts`
- `src/renderer/Scene.ts`
- `index.html` (canvas element)
- `src/style.css` (fullscreen styles)

---

## Task 4: Application State Management

**Priority:** P1 (High)
**Estimated Complexity:** Low

### Description
Create a simple state manager to track application status and coordinate between audio and rendering.

### Acceptance Criteria
- [ ] AppState interface implemented
- [ ] State transitions: loading -> ready -> running
- [ ] Error states properly tracked
- [ ] State changes trigger UI updates

### Implementation Steps
1. Create `src/state/AppState.ts`
2. Define state machine with valid transitions
3. Add state change listeners/callbacks
4. Connect to audio and renderer initialization

### Files to Create/Modify
- `src/state/AppState.ts`
- `src/types.ts`

---

## Task 5: UI Overlay

**Priority:** P1 (High)
**Estimated Complexity:** Low

### Description
Create minimal UI overlay for start button and error messages.

### Acceptance Criteria
- [ ] "Start" button displayed on load
- [ ] Button click triggers microphone permission
- [ ] Button hidden after permission granted
- [ ] Error messages displayed clearly
- [ ] Retry option for denied permissions
- [ ] Non-intrusive styling

### Implementation Steps
1. Create `src/ui/Overlay.ts`
2. Add DOM elements programmatically (no React/Vue)
3. Style with CSS (centered, semi-transparent background)
4. Wire up event handlers
5. Show/hide based on AppState

### Files to Create/Modify
- `src/ui/Overlay.ts`
- `src/style.css`

---

## Task 6: Integration and Main Loop

**Priority:** P0 (Critical)
**Estimated Complexity:** Medium

### Description
Connect all components in the main application loop - audio feeds into renderer each frame.

### Acceptance Criteria
- [ ] Audio data passed to renderer each frame
- [ ] FPS counter visible (dev only)
- [ ] Placeholder visualization responds to audio
- [ ] No memory leaks (checked with DevTools)
- [ ] Graceful degradation if audio unavailable

### Implementation Steps
1. Update `src/main.ts` to orchestrate components
2. Create main render loop with requestAnimationFrame
3. Pass AudioData to renderer each frame
4. Add simple audio-reactive behavior (e.g., scale cube by volume)
5. Profile for performance issues

### Files to Create/Modify
- `src/main.ts`
- `src/renderer/Renderer.ts` (add audio data input)

---

## Task 7: Deployment Configuration

**Priority:** P2 (Medium)
**Estimated Complexity:** Low

### Description
Configure Netlify deployment for static hosting.

### Acceptance Criteria
- [ ] `netlify.toml` created with build command
- [ ] Build output goes to `dist/`
- [ ] SPA routing configured (single index.html)
- [ ] Works via `netlify deploy --prod`

### Implementation Steps
1. Create `netlify.toml`
2. Configure build command: `bun run build`
3. Configure publish directory: `dist`
4. Add headers for proper CORS/MIME types
5. Test local build matches deployed

### Files to Create/Modify
- `netlify.toml`

---

## Task 8: Error Handling and Edge Cases

**Priority:** P1 (High)
**Estimated Complexity:** Medium

### Description
Implement robust error handling for all failure scenarios.

### Acceptance Criteria
- [ ] WebGL not supported - clear message shown
- [ ] Web Audio not supported - clear message shown
- [ ] Microphone not available - helpful error
- [ ] Permission denied - retry option
- [ ] Generic errors caught and displayed

### Implementation Steps
1. Add feature detection checks on load
2. Create error message templates
3. Implement graceful degradation where possible
4. Add try/catch wrappers around async operations
5. Test error states manually

### Files to Create/Modify
- `src/main.ts`
- `src/ui/Overlay.ts`

---

## Dependency Graph

```
Task 1 (Project Init)
    │
    ├──▶ Task 2 (Audio Engine)
    │         │
    │         └──▶ Task 6 (Integration) ◀──┐
    │                     │                │
    ├──▶ Task 3 (Renderer) ───────────────┘
    │
    ├──▶ Task 4 (State) ──────▶ Task 5 (UI)
    │                                │
    └──▶ Task 7 (Deploy)            │
                                     │
         Task 8 (Errors) ◀───────────┘
```

## Recommended Order

1. **Task 1** - Project Init (foundation)
2. **Task 3** - Renderer (visual feedback early)
3. **Task 2** - Audio Engine (core functionality)
4. **Task 4** - State Management
5. **Task 5** - UI Overlay
6. **Task 6** - Integration
7. **Task 8** - Error Handling
8. **Task 7** - Deployment
