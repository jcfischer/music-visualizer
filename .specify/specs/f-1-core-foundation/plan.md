# Technical Plan: F-1 Core Foundation

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser (SPA)                            │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────────┐    │
│  │   index.html │   │  main.ts   │   │   styles.css    │    │
│  │  (entry)    │──▶│  (app init) │   │  (minimal UI)   │    │
│  └─────────────┘   └──────┬──────┘   └─────────────────┘    │
│                           │                                  │
│         ┌─────────────────┼─────────────────┐               │
│         ▼                 ▼                 ▼               │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────┐       │
│  │ AudioEngine │   │ Renderer    │   │ StateManager│       │
│  │ (Web Audio) │──▶│ (WebGL/3js) │◀──│ (app state) │       │
│  └──────┬──────┘   └──────┬──────┘   └─────────────┘       │
│         │                 │                                  │
│         ▼                 ▼                                  │
│  ┌─────────────┐   ┌─────────────┐                          │
│  │ FFT Analyzer│   │ 3D Canvas   │                          │
│  │ (frequency) │   │ (fullscreen)│                          │
│  └─────────────┘   └─────────────┘                          │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Build | Vite | Fast bundling, native ES modules, TypeScript support |
| Language | TypeScript | Type safety, better tooling |
| 3D Engine | Three.js | Widely adopted, good WebGL abstraction, shader support |
| Audio | Web Audio API | Browser-native, no external deps, real-time analysis |
| Deployment | Netlify | Free tier, simple static hosting, automatic HTTPS |

## Data Model

### AudioData (per frame)
```typescript
interface AudioData {
  frequencyBins: Float32Array;  // FFT output (128/256/512 bins)
  timeDomainData: Float32Array; // Waveform data
  volume: number;               // RMS volume 0-1
  bass: number;                 // Low freq energy 0-1
  mid: number;                  // Mid freq energy 0-1
  treble: number;               // High freq energy 0-1
  isBeat: boolean;              // Beat detected flag
}
```

### AppState
```typescript
interface AppState {
  status: 'loading' | 'ready' | 'running' | 'error';
  error: string | null;
  microphonePermission: 'pending' | 'granted' | 'denied';
  fps: number;
}
```

## Implementation Phases

### Phase 1: Project Setup
- Initialize Vite + TypeScript project
- Configure build for single-file output
- Add Three.js dependency
- Setup Netlify deployment config

### Phase 2: Audio Pipeline
- Implement microphone permission flow
- Create AudioContext and AnalyserNode
- Build FFT data extraction
- Add beat detection algorithm

### Phase 3: Rendering Foundation
- Create fullscreen WebGL canvas
- Initialize Three.js scene/camera/renderer
- Implement resize handling
- Add basic shader placeholder

### Phase 4: Integration
- Connect audio data to render loop
- Add state management
- Implement UI overlays (start button, errors)
- Performance optimization

## File Structure

```
music-visualizer/
├── index.html                 # Single HTML entry point
├── src/
│   ├── main.ts               # Application entry
│   ├── audio/
│   │   ├── AudioEngine.ts    # Web Audio setup
│   │   └── Analyzer.ts       # FFT and beat detection
│   ├── renderer/
│   │   ├── Renderer.ts       # Three.js initialization
│   │   ├── Scene.ts          # Scene management
│   │   └── shaders/
│   │       └── placeholder.glsl
│   ├── state/
│   │   └── AppState.ts       # State management
│   ├── ui/
│   │   └── Overlay.ts        # Start button, error messages
│   └── types.ts              # Shared types
├── public/
│   └── (static assets if any)
├── vite.config.ts            # Vite configuration
├── tsconfig.json             # TypeScript config
├── package.json
├── netlify.toml              # Deployment config
└── .specify/                 # SpecFlow artifacts
```

## Dependencies

### Runtime (bundled)
- `three` - 3D rendering

### Development
- `vite` - Build tool
- `typescript` - Type checking
- `@types/three` - Three.js types

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Browser mic permission UX varies | Medium | Low | Clear instructions, retry button |
| WebGL not supported on old browsers | Low | High | Detect early, show clear error |
| Audio latency issues | Medium | Medium | Tune FFT size, use requestAnimationFrame |
| Mobile performance | Medium | Medium | Lower FFT resolution on mobile |
| Bundle size too large | Low | Low | Tree-shake Three.js, lazy load |

## Success Validation

- [ ] `bun create vite` project works
- [ ] Microphone permission flow functional
- [ ] FFT data captured at 60fps
- [ ] Three.js canvas renders fullscreen
- [ ] Build outputs single bundle
- [ ] Deploys to Netlify successfully
