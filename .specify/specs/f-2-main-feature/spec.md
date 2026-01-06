# Specification: F-2 Main Feature

## Overview

Multiple distinct 3D visualizers that respond to music in unique ways. This feature builds on F-1's audio analysis foundation to provide a variety of visually impressive, audio-reactive animations that users can switch between manually or have cycle automatically.

## User Scenarios

### US-1: Viewing a Visualizer Responding to Music
**Given** the application is running and receiving audio
**When** music plays through the microphone
**Then** the visualizer animates in sync with the music
**And** different frequency ranges (bass/mid/treble) produce distinct visual effects

### US-2: Manual Switching Between Visualizers
**Given** a visualizer is currently active
**When** the user presses a keyboard key or taps the screen
**Then** the display transitions smoothly to a different visualizer
**And** the new visualizer immediately reacts to the current audio

### US-3: Automatic Cycling Mode
**Given** the application is running
**When** auto-cycle mode is enabled
**Then** visualizers automatically switch at configurable intervals (e.g., 30 seconds)
**And** transitions are smooth and visually pleasing

### US-4: Beat Response Experience
**Given** music with a strong beat is playing
**When** a beat is detected
**Then** the visualizer responds with a dramatic visual pulse or effect
**And** the effect intensity corresponds to the beat strength

### US-5: Silent Audio Handling
**Given** no significant audio is detected
**When** the visualizer is active
**Then** an ambient idle animation plays
**And** the visualizer smoothly ramps back up when audio resumes

### US-6: Volume Response
**Given** the application is receiving audio
**When** the volume changes
**Then** the visualizer scale/intensity adjusts accordingly
**And** both quiet and loud audio produce appropriate visuals

## Functional Requirements

### FR-1: Minimum Visualizer Count
The application MUST provide at least 5 distinct visualizers, each with a unique visual identity.

### FR-2: Visual Diversity
Visualizers MUST vary in:
- Geometry type (particles, meshes, fractals, geometric shapes)
- Color scheme (monochrome, rainbow, complementary, reactive)
- Movement style (flowing, pulsing, rotating, exploding)
- Complexity (simple and clean vs. detailed and busy)

### FR-3: Audio-Reactive Animation
Each visualizer MUST respond to audio analysis data:
- Bass frequencies: Drive primary motion/scale
- Mid frequencies: Influence secondary elements
- Treble frequencies: Add detail/sparkle effects
- Beat detection: Trigger impact effects

### FR-4: Manual Switching
Users MUST be able to switch visualizers:
- Keyboard: Left/Right arrows or number keys (1-5)
- Touch: Swipe left/right on mobile

### FR-5: Auto-Cycle Mode
The application MUST support automatic visualizer cycling:
- Configurable interval (default: 30 seconds)
- Can be toggled on/off

### FR-6: Smooth Transitions
Visualizer transitions MUST be smooth:
- Crossfade or morphing animation
- Duration: <1 second
- No jarring visual breaks

### FR-7: Idle Animation State
Each visualizer MUST have an ambient idle state:
- Plays when audio is silent
- Visually interesting but subtle
- Instantly responsive when audio resumes

### FR-8: Dynamic Color Changes
Visualizers SHOULD include color modes:
- Beat-reactive color pulses
- Frequency-mapped color shifts
- Time-based color cycling option

### FR-9: Visualizer Names
Each visualizer MUST have a memorable name displayed briefly when switched.

## Non-Functional Requirements

### NFR-1: Performance
- All visualizers MUST maintain 30+ FPS
- Complex visualizers MAY reduce particle counts on lower-end devices

### NFR-2: Visual Quality
- Visualizers MUST produce a "wow factor" - visually impressive enough to be conversation starters at parties
- Effects MUST look intentional and polished, not random

### NFR-3: Audio Responsiveness
- Visual response to audio MUST be perceptible within 50ms
- Beat detection MUST feel "on time" with the music

### NFR-4: Style Variety
Visualizers SHOULD cover different aesthetic styles:
- Retro/nostalgic (classic visualizer feel)
- Modern/minimalist (clean geometric)
- Psychedelic (colorful, flowing)
- Futuristic (sci-fi, technological)
- Organic (nature-inspired)

## Visualizer Concepts

### V-1: "Nebula"
Particle cloud that pulses and swirls with music. Bass drives expansion, treble creates sparkles.

### V-2: "Waveform Canyon"
3D terrain generated from audio waveform. Camera flies through the canyon as it forms.

### V-3: "Geometric Pulse"
Rotating 3D polyhedra that scale and morph with beat. Clean, minimalist aesthetic.

### V-4: "Aurora"
Flowing ribbon/curtain effect like northern lights. Colors shift with frequency spectrum.

### V-5: "Digital Rain"
Matrix-style falling particles that react to audio. Speed and density follow music intensity.

## Technical Constraints

- Each visualizer implemented as a modular component
- Shared audio data interface from F-1
- WebGL 2.0 shaders for performance
- Three.js for 3D rendering abstraction
- TypeScript for type safety

## Out of Scope

- User-created visualizers
- Visualizer parameter customization UI (covered in F-3)
- Visualizer marketplace/sharing
- Custom color scheme editor

## Success Criteria

- [ ] 5+ distinct visualizers implemented
- [ ] All visualizers respond to audio reactively
- [ ] Manual switching works (keyboard + touch)
- [ ] Auto-cycle mode functions correctly
- [ ] Smooth transitions between visualizers
- [ ] 30+ FPS maintained on all visualizers
- [ ] Visualizers are visually impressive ("party-worthy")
