# Technical Plan: F-2 Main Feature (Multiple Visualizers)

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Browser (SPA)                                    │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐                                                        │
│  │   main.ts    │────┐                                                   │
│  │  (existing)  │    │                                                   │
│  └──────────────┘    │                                                   │
│                      ▼                                                   │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │                    VisualizerManager                                │ │
│  │  ┌─────────────┐  ┌─────────────┐  ┌───────────────┐               │ │
│  │  │  Registry   │  │  Switcher   │  │  AutoCycler   │               │ │
│  │  │ (visualizers)│  │ (transitions)│  │ (timer mode)  │              │ │
│  │  └─────────────┘  └─────────────┘  └───────────────┘               │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│                      │                                                   │
│         ┌────────────┴────────────┬────────────┬────────────┐           │
│         ▼                         ▼            ▼            ▼           │
│  ┌─────────────┐          ┌─────────────┐  ┌─────────┐  ┌─────────┐    │
│  │   Nebula    │          │  Waveform   │  │ Pulse   │  │  etc... │    │
│  │ (particles) │          │  Canyon     │  │ (geom)  │  │         │    │
│  └──────┬──────┘          └──────┬──────┘  └────┬────┘  └────┬────┘    │
│         │                        │              │            │          │
│         └────────────────────────┴──────────────┴────────────┘          │
│                                  │                                       │
│                                  ▼                                       │
│                        ┌─────────────────┐                              │
│                        │ BaseVisualizer  │ (abstract)                   │
│                        │ - init()        │                              │
│                        │ - render(audio) │                              │
│                        │ - dispose()     │                              │
│                        │ - transition()  │                              │
│                        └─────────────────┘                              │
└─────────────────────────────────────────────────────────────────────────┘
```

## Technology Stack

| Component | Technology | Rationale |
|-----------|------------|-----------|
| Visualizers | Three.js + Custom Shaders | Existing foundation, WebGL 2.0 support |
| Particles | Three.js Points/InstancedMesh | High-performance particle systems |
| Transitions | GSAP or custom lerp | Smooth crossfade/morph animations |
| State | VisualizerState class | Manages active visualizer, auto-cycle |
| Input | Keyboard + Touch events | Universal switching support |

## Data Model

### Visualizer Interface
```typescript
interface Visualizer {
  id: string;
  name: string;
  description: string;
  init(scene: THREE.Scene, camera: THREE.Camera): void;
  render(audioData: AudioData, deltaTime: number): void;
  dispose(): void;
  transitionIn(): Promise<void>;
  transitionOut(): Promise<void>;
}
```

### VisualizerState
```typescript
interface VisualizerState {
  current: Visualizer | null;
  index: number;
  available: Visualizer[];
  autoCycle: boolean;
  cycleInterval: number;      // ms (default: 30000)
  lastSwitch: number;         // timestamp
  transitioning: boolean;
}
```

### InputEvent
```typescript
type VisualizerInput =
  | { type: 'next' }
  | { type: 'previous' }
  | { type: 'select'; index: number }
  | { type: 'toggleAutoCycle' };
```

## Implementation Phases

### Phase 1: Visualizer Architecture
- Create `BaseVisualizer` abstract class
- Define `Visualizer` interface with lifecycle methods
- Refactor existing cube render into first visualizer
- Create `VisualizerRegistry` for registration

### Phase 2: Visualizer Manager
- Create `VisualizerManager` to coordinate visualizers
- Implement switching logic (manual)
- Add transition system (crossfade)
- Connect to existing render loop

### Phase 3: Core Visualizers (5)
- **V-1: Nebula** - Particle cloud with swirling/pulsing
- **V-2: Waveform Canyon** - 3D terrain from audio waveform
- **V-3: Geometric Pulse** - Rotating polyhedra
- **V-4: Aurora** - Flowing ribbon/curtain shader
- **V-5: Digital Rain** - Matrix-style particles

### Phase 4: Auto-Cycle & Polish
- Implement auto-cycle timer mode
- Add keyboard/touch input handlers
- Display visualizer name on switch
- Implement idle/ambient states

## File Structure (additions to existing)

```
src/
├── visualizers/
│   ├── index.ts              # Exports all visualizers
│   ├── BaseVisualizer.ts     # Abstract base class
│   ├── VisualizerManager.ts  # Orchestration/switching
│   ├── Nebula.ts             # V-1: Particle cloud
│   ├── WaveformCanyon.ts     # V-2: 3D terrain
│   ├── GeometricPulse.ts     # V-3: Polyhedra
│   ├── Aurora.ts             # V-4: Ribbon shader
│   └── DigitalRain.ts        # V-5: Matrix particles
├── shaders/
│   ├── aurora.vert           # Aurora vertex shader
│   ├── aurora.frag           # Aurora fragment shader
│   ├── particle.vert         # Shared particle vertex
│   └── particle.frag         # Shared particle fragment
├── input/
│   └── InputHandler.ts       # Keyboard + touch events
└── types.ts                  # (add visualizer types)
```

## Dependencies

### New Runtime Dependencies
- None (Three.js already included)

### Optional Performance Enhancements
- `three/examples/jsm/postprocessing` - Bloom effect
- Custom shader chunks for visualizers

## Visualizer Specifications

### V-1: Nebula
- 5000-10000 particles in sphere distribution
- Particles orbit center point
- Bass: sphere expansion/contraction
- Mid: orbital velocity
- Treble: particle brightness/sparkle
- Beat: burst effect outward

### V-2: Waveform Canyon
- PlaneGeometry (128x64 vertices)
- Y displacement from frequencyBins
- Camera flies along Z axis
- Color gradient by height
- Fog for depth effect

### V-3: Geometric Pulse
- Icosahedron/Dodecahedron meshes
- Wireframe or solid based on treble
- Scale pulses with bass
- Rotation speed from mid
- Beat: vertex displacement spike

### V-4: Aurora
- Custom shader with sine wave distortion
- Vertex displacement from audio
- Gradient colors shift with frequency
- Flowing ribbon geometry
- Alpha blending for ethereal effect

### V-5: Digital Rain
- InstancedMesh for performance
- Characters fall with varying speeds
- Speed correlates to volume
- Brightness pulses on beat
- Matrix-style green palette

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Performance drop with particles | Medium | High | LOD system, reduce particles on mobile |
| Shader compilation errors | Low | Medium | Fallback to simpler shaders |
| Transition flickering | Medium | Low | Use opacity crossfade |
| Touch events conflict | Low | Low | Debounce, clear gesture zones |
| Visual coherence | Medium | Medium | Consistent color palettes, test combinations |

## Success Validation

- [ ] 5 distinct visualizers implemented and working
- [ ] All respond to bass/mid/treble/beat
- [ ] Keyboard switching (1-5, arrows)
- [ ] Touch switching (swipe)
- [ ] Auto-cycle mode toggles correctly
- [ ] Transitions smooth (<1s)
- [ ] 30+ FPS on all visualizers
- [ ] Idle states for silent audio
- [ ] Name displays briefly on switch
