# Implementation Tasks: F-2 Main Feature (Multiple Visualizers)

## Overview

These tasks implement the multiple visualizers feature, building on F-1's audio pipeline and rendering foundation to create 5 distinct audio-reactive visualizations with switching and auto-cycle capabilities.

---

## Group 1: Foundation Architecture

### Task 1: Visualizer Types & Interfaces

**Priority:** P0 (Critical)
**Complexity:** Low
**Dependencies:** F-1 complete

#### Description
Define TypeScript interfaces and types for the visualizer system.

#### Acceptance Criteria
- [ ] Visualizer interface with lifecycle methods (init, render, dispose, transitionIn, transitionOut)
- [ ] VisualizerState interface for manager state
- [ ] VisualizerInput union type for input events
- [ ] AudioData import from existing types

#### Implementation Steps
1. Add visualizer interfaces to `src/types.ts`
2. Define `Visualizer`, `VisualizerState`, `VisualizerMetadata` interfaces
3. Define input event types

#### Files
- `src/types.ts` (modify)

---

### Task 2: BaseVisualizer Abstract Class

**Priority:** P0 (Critical)
**Complexity:** Medium
**Dependencies:** Task 1

#### Description
Create abstract base class that all visualizers extend, providing shared functionality.

#### Acceptance Criteria
- [ ] Abstract class with lifecycle method stubs
- [ ] Common scene/camera references
- [ ] Shared transition logic (opacity fade)
- [ ] Dispose pattern for Three.js cleanup
- [ ] Idle state detection and handling

#### Implementation Steps
1. Create `src/visualizers/BaseVisualizer.ts`
2. Implement constructor with scene/camera injection
3. Add abstract `render(audioData, delta)` method
4. Implement default transition methods (can be overridden)
5. Add idle animation state management

#### Files
- `src/visualizers/BaseVisualizer.ts` (create)

#### Code Reference
```typescript
export abstract class BaseVisualizer implements Visualizer {
  protected scene: THREE.Scene;
  protected camera: THREE.Camera;
  protected group: THREE.Group;

  abstract render(audioData: AudioData, deltaTime: number): void;

  async transitionIn(): Promise<void> {
    // Default opacity fade in
  }

  async transitionOut(): Promise<void> {
    // Default opacity fade out
  }
}
```

---

### Task 3: VisualizerManager

**Priority:** P0 (Critical)
**Complexity:** High
**Dependencies:** Task 2

#### Description
Orchestration class that manages visualizer lifecycle, switching, and state.

#### Acceptance Criteria
- [ ] Register visualizers at startup
- [ ] Switch between visualizers (next/previous/index)
- [ ] Handle transitions during switch
- [ ] Manage auto-cycle timer
- [ ] Expose current visualizer for render loop
- [ ] Event emitter for state changes

#### Implementation Steps
1. Create `src/visualizers/VisualizerManager.ts`
2. Implement registry pattern for visualizers
3. Add switchTo() method with transition coordination
4. Implement auto-cycle timer with start/stop
5. Connect to input handler events
6. Add state getters (current, index, autoCycle)

#### Files
- `src/visualizers/VisualizerManager.ts` (create)
- `src/visualizers/index.ts` (create - exports)

---

### Task 4: InputHandler

**Priority:** P0 (Critical)
**Complexity:** Medium
**Dependencies:** Task 3

#### Description
Handle keyboard and touch input for visualizer switching.

#### Acceptance Criteria
- [ ] Arrow keys (Left/Right) switch previous/next
- [ ] Number keys (1-5) select specific visualizer
- [ ] Space bar toggles auto-cycle
- [ ] Touch swipe left/right on mobile
- [ ] Debounced to prevent rapid switching
- [ ] Works with fullscreen mode

#### Implementation Steps
1. Create `src/input/InputHandler.ts`
2. Add keyboard event listeners
3. Implement touch gesture detection
4. Create event emitter for visualizer inputs
5. Add debounce (300ms) for rapid presses
6. Connect to VisualizerManager

#### Files
- `src/input/InputHandler.ts` (create)

---

## Group 2: Core Visualizers [P] (Parallel)

### Task 5: Nebula Visualizer [P]

**Priority:** P1 (High)
**Complexity:** High
**Dependencies:** Task 2, Task 3

#### Description
Particle cloud that swirls and pulses with music - space nebula aesthetic.

#### Acceptance Criteria
- [ ] 5000-10000 particles in sphere distribution
- [ ] Particles orbit central point
- [ ] Bass: sphere expansion/contraction
- [ ] Mid: orbital velocity changes
- [ ] Treble: particle brightness/sparkle
- [ ] Beat: outward burst effect
- [ ] Idle: slow gentle drift

#### Implementation Steps
1. Create `src/visualizers/Nebula.ts`
2. Use THREE.Points with BufferGeometry
3. Create particle positions in sphere (random distribution)
4. Implement orbit motion in render loop
5. Add audio-reactive scale/velocity modifiers
6. Implement beat burst (particles move outward briefly)
7. Add custom shader for glow effect

#### Files
- `src/visualizers/Nebula.ts` (create)
- `src/shaders/particle.vert` (create)
- `src/shaders/particle.frag` (create)

---

### Task 6: WaveformCanyon Visualizer [P]

**Priority:** P1 (High)
**Complexity:** High
**Dependencies:** Task 2, Task 3

#### Description
3D terrain generated from audio waveform - camera flies through canyon.

#### Acceptance Criteria
- [ ] PlaneGeometry (128x64 vertices)
- [ ] Y displacement from frequencyBins
- [ ] Camera flies along Z axis continuously
- [ ] Color gradient by height
- [ ] Fog for depth effect
- [ ] Beat: terrain spike effect
- [ ] Idle: flat plane with ripples

#### Implementation Steps
1. Create `src/visualizers/WaveformCanyon.ts`
2. Create PlaneGeometry with high vertex count
3. Update vertex Y positions from FFT data each frame
4. Animate camera along Z axis
5. Apply height-based color gradient (shader)
6. Add THREE.Fog for atmospheric depth
7. Implement beat-triggered spikes

#### Files
- `src/visualizers/WaveformCanyon.ts` (create)

---

### Task 7: GeometricPulse Visualizer [P]

**Priority:** P1 (High)
**Complexity:** Medium
**Dependencies:** Task 2, Task 3

#### Description
Rotating 3D polyhedra that scale and morph with beat - clean minimalist aesthetic.

#### Acceptance Criteria
- [ ] Icosahedron or Dodecahedron geometry
- [ ] Wireframe/solid toggle based on treble level
- [ ] Scale pulses with bass
- [ ] Rotation speed from mid frequencies
- [ ] Beat: vertex displacement spike
- [ ] Multiple nested shapes
- [ ] Idle: slow rotation

#### Implementation Steps
1. Create `src/visualizers/GeometricPulse.ts`
2. Create nested polyhedra (3 sizes)
3. Implement scale animation from bass
4. Add rotation speed modulation from mid
5. Toggle wireframe based on treble threshold
6. Add vertex displacement on beat detect
7. Use different colors per shape

#### Files
- `src/visualizers/GeometricPulse.ts` (create)

---

### Task 8: Aurora Visualizer [P]

**Priority:** P1 (High)
**Complexity:** High
**Dependencies:** Task 2, Task 3

#### Description
Flowing ribbon/curtain effect like northern lights - custom shader based.

#### Acceptance Criteria
- [ ] Custom vertex/fragment shaders
- [ ] Sine wave distortion animates flow
- [ ] Vertex displacement from audio
- [ ] Gradient colors shift with frequency spectrum
- [ ] Alpha blending for ethereal effect
- [ ] Multiple overlapping layers
- [ ] Idle: slow wave motion

#### Implementation Steps
1. Create `src/visualizers/Aurora.ts`
2. Create PlaneGeometry for ribbon
3. Write custom vertex shader with sine wave
4. Write fragment shader with gradient colors
5. Pass audio uniforms to shader
6. Add alpha blending and additive rendering
7. Create multiple ribbon layers

#### Files
- `src/visualizers/Aurora.ts` (create)
- `src/shaders/aurora.vert` (create)
- `src/shaders/aurora.frag` (create)

---

### Task 9: DigitalRain Visualizer [P]

**Priority:** P1 (High)
**Complexity:** Medium
**Dependencies:** Task 2, Task 3

#### Description
Matrix-style falling particles that react to audio.

#### Acceptance Criteria
- [ ] InstancedMesh for performance (1000+ particles)
- [ ] Characters/squares fall with varying speeds
- [ ] Speed correlates to volume
- [ ] Brightness pulses on beat
- [ ] Matrix-style green color palette
- [ ] Particles reset at bottom
- [ ] Idle: slow trickle

#### Implementation Steps
1. Create `src/visualizers/DigitalRain.ts`
2. Use THREE.InstancedMesh for particles
3. Initialize particle positions in column grid
4. Implement falling animation with wrap-around
5. Modulate fall speed by audio volume
6. Flash brightness on beat detection
7. Add depth variation for 3D effect

#### Files
- `src/visualizers/DigitalRain.ts` (create)

---

## Group 3: State & UI

### Task 10: Auto-Cycle Timer

**Priority:** P2 (Medium)
**Complexity:** Low
**Dependencies:** Task 3

#### Description
Implement automatic visualizer cycling at configurable intervals.

#### Acceptance Criteria
- [ ] Timer switches visualizer every N seconds (default: 30)
- [ ] Toggle on/off via space bar
- [ ] Timer resets on manual switch
- [ ] Visual indicator when auto-cycle active
- [ ] Configurable interval

#### Implementation Steps
1. Add auto-cycle logic to VisualizerManager
2. Use setInterval with cleanup
3. Reset timer on manual switch
4. Expose toggle method
5. Persist state (optional: localStorage)

#### Files
- `src/visualizers/VisualizerManager.ts` (modify)

---

### Task 11: Visualizer Label Display

**Priority:** P2 (Medium)
**Complexity:** Low
**Dependencies:** Task 3, Task 5-9

#### Description
Display visualizer name briefly when switching.

#### Acceptance Criteria
- [ ] Name appears on switch (centered, bottom)
- [ ] Fades in/out (opacity animation)
- [ ] Visible for 2 seconds
- [ ] Non-intrusive styling
- [ ] Shows "Auto" indicator if auto-cycle on

#### Implementation Steps
1. Add label element to Overlay.ts
2. Subscribe to VisualizerManager switch events
3. Show name with CSS transition
4. Auto-hide after timeout
5. Add auto-cycle indicator badge

#### Files
- `src/ui/Overlay.ts` (modify)
- `src/style.css` (modify)

---

### Task 12: AppState Integration

**Priority:** P1 (High)
**Complexity:** Low
**Dependencies:** Task 3

#### Description
Extend AppState to include visualizer state.

#### Acceptance Criteria
- [ ] Current visualizer index in state
- [ ] Auto-cycle status in state
- [ ] Available visualizer count
- [ ] State changes trigger UI updates

#### Implementation Steps
1. Extend AppState interface
2. Connect VisualizerManager to state
3. Add state change listeners
4. Update UI bindings

#### Files
- `src/types.ts` (modify)
- `src/state/AppState.ts` (modify)

---

## Group 4: Integration

### Task 13: Renderer Integration

**Priority:** P0 (Critical)
**Complexity:** Medium
**Dependencies:** Task 3, Task 5-9

#### Description
Integrate VisualizerManager with existing Renderer class.

#### Acceptance Criteria
- [ ] Renderer delegates to VisualizerManager
- [ ] Scene shared between components
- [ ] Transitions don't interrupt render loop
- [ ] Performance maintained (30+ FPS)
- [ ] Dispose pattern works for all visualizers

#### Implementation Steps
1. Modify Renderer to accept VisualizerManager
2. Update render() to delegate to current visualizer
3. Handle scene management (clear/add groups)
4. Ensure proper cleanup on visualizer switch

#### Files
- `src/renderer/Renderer.ts` (modify)

---

### Task 14: Main App Connection

**Priority:** P0 (Critical)
**Complexity:** Medium
**Dependencies:** Task 13, Task 4

#### Description
Wire up all new components in main.ts.

#### Acceptance Criteria
- [ ] VisualizerManager initialized with all visualizers
- [ ] InputHandler connected
- [ ] Render loop passes audio data to visualizers
- [ ] No circular dependencies
- [ ] Clean initialization order

#### Implementation Steps
1. Import all visualizers in main.ts
2. Create VisualizerManager instance
3. Register all visualizers
4. Initialize InputHandler
5. Connect to render loop
6. Handle cleanup on page unload

#### Files
- `src/main.ts` (modify)

---

### Task 15: Overlay UI Update

**Priority:** P2 (Medium)
**Complexity:** Low
**Dependencies:** Task 11, Task 12

#### Description
Update Overlay to show visualizer controls hint.

#### Acceptance Criteria
- [ ] Brief control hint on first load (arrows/swipe)
- [ ] Hint dismisses after first interaction
- [ ] Optional: small control icon in corner
- [ ] Mobile-friendly touch hints

#### Implementation Steps
1. Add hint text element
2. Show on first load only (localStorage flag)
3. Hide on first input event
4. Style unobtrusively

#### Files
- `src/ui/Overlay.ts` (modify)
- `src/style.css` (modify)

---

## Dependency Graph

```
Task 1 (Types)
    │
    └──▶ Task 2 (BaseVisualizer)
              │
              └──▶ Task 3 (VisualizerManager) ◀──┐
                        │                        │
         ┌──────────────┼──────────────┐         │
         │              │              │         │
         ▼              ▼              ▼         │
    ┌─────────┐   ┌─────────┐   ┌─────────┐    │
    │ Task 5  │   │ Task 6  │   │ Task 7  │    │
    │ Nebula  │   │ Canyon  │   │ Pulse   │    │
    │   [P]   │   │   [P]   │   │   [P]   │    │
    └─────────┘   └─────────┘   └─────────┘    │
         │              │              │        │
         │         ┌─────────┐   ┌─────────┐   │
         │         │ Task 8  │   │ Task 9  │   │
         │         │ Aurora  │   │ Rain    │   │
         │         │   [P]   │   │   [P]   │   │
         │         └─────────┘   └─────────┘   │
         │              │              │        │
         └──────────────┴──────────────┘        │
                        │                       │
              ┌─────────┴─────────┐             │
              ▼                   ▼             │
         Task 4               Task 10          │
        (Input)             (AutoCycle)        │
              │                   │             │
              └─────────┬─────────┘             │
                        │                       │
                        ▼                       │
                   Task 13 ─────────────────────┘
                  (Renderer)
                        │
                        ▼
                   Task 14
                   (Main)
                        │
           ┌────────────┼────────────┐
           ▼            ▼            ▼
      Task 11      Task 12      Task 15
      (Label)      (State)     (Overlay)
```

## Recommended Order

### Phase 1: Foundation
1. **Task 1** - Types & Interfaces
2. **Task 2** - BaseVisualizer
3. **Task 3** - VisualizerManager

### Phase 2: Visualizers (Parallel)
4. **Tasks 5-9** - All 5 visualizers can be developed in parallel

### Phase 3: Input & Integration
5. **Task 4** - InputHandler
6. **Task 10** - Auto-Cycle Timer
7. **Task 13** - Renderer Integration
8. **Task 14** - Main App Connection

### Phase 4: Polish
9. **Task 11** - Visualizer Label
10. **Task 12** - AppState Integration
11. **Task 15** - Overlay Update

---

## Testing Notes

Each visualizer should be tested for:
- 30+ FPS performance
- Audio reactivity (bass/mid/treble/beat)
- Idle state when silent
- Transition in/out smoothness
- Dispose cleanup (no memory leaks)
- Mobile touch input
