# Specification: F-1 Core Foundation

## Overview

Basic project setup and structure for the music visualizer web application. This establishes the foundational architecture including static HTML delivery, audio input capture via Web Audio API, and WebGL-based 3D rendering infrastructure.

## User Scenarios

### US-1: Loading the Application
**Given** a user navigates to the music visualizer URL
**When** the page loads
**Then** a fullscreen 3D canvas is displayed with a loading indicator while resources initialize

### US-2: Granting Microphone Access
**Given** the application has loaded
**When** the user clicks a "Start" button
**Then** the browser prompts for microphone permission
**And** upon approval, the audio analysis pipeline begins

### US-3: Denying Microphone Access
**Given** the application has loaded
**When** the user denies microphone permission
**Then** a friendly message explains that microphone access is required
**And** provides a way to retry the permission request

### US-4: Viewing the 3D Canvas
**Given** microphone access has been granted
**When** the audio pipeline is active
**Then** a 3D canvas fills the browser viewport
**And** responds to audio input with visual feedback

### US-5: Offline Functionality
**Given** the user has loaded the page once
**When** they access it without internet connection
**Then** the application works fully offline (all assets bundled)

## Functional Requirements

### FR-1: Static HTML Delivery
The application MUST be deliverable as a single HTML file (or minimal static assets) that can be hosted on any static web server including Netlify.

### FR-2: Audio Input Capture
The application MUST capture audio input from the user's microphone using the Web Audio API's `getUserMedia()` interface.

### FR-3: Audio Analysis Pipeline
The application MUST analyze audio input in real-time using FFT (Fast Fourier Transform) to extract:
- Frequency spectrum data
- Amplitude/volume levels
- Beat detection signals

### FR-4: WebGL 3D Rendering Canvas
The application MUST provide a fullscreen WebGL 2.0 canvas capable of rendering 3D graphics with shaders.

### FR-5: Responsive Canvas Sizing
The canvas MUST automatically resize to fill the browser viewport and handle window resize events.

### FR-6: Microphone Permission Handling
The application MUST gracefully handle:
- Permission granted state
- Permission denied state
- Permission prompt pending state
- Device not available state

### FR-7: Visual Ready State Indicator
The application MUST provide visual feedback indicating:
- Loading state
- Ready to start state
- Active/running state
- Error state

### FR-8: Error State Communication
The application MUST display user-friendly error messages for:
- WebGL not supported
- Web Audio API not supported
- Microphone not available
- Any initialization failures

## Non-Functional Requirements

### NFR-1: Performance
- Rendering MUST maintain 30+ FPS during normal operation
- Audio analysis latency MUST be under 50ms
- Initial load time MUST be under 3 seconds

### NFR-2: Browser Compatibility
MUST support modern browsers with:
- Web Audio API support
- WebGL 2.0 support
- `getUserMedia()` support
- Target: Chrome 90+, Firefox 88+, Safari 15+, Edge 90+

### NFR-3: No External Runtime Dependencies
The application MUST NOT require external CDN resources at runtime. All code and assets MUST be bundled.

### NFR-4: Deployability
MUST be deployable to Netlify via simple static file hosting with no server-side requirements.

### NFR-5: Mobile Responsiveness
SHOULD work on mobile devices with touch interaction support.

## Technical Constraints

- Single-page application (no routing required)
- TypeScript for type safety
- Vite for bundling and development
- No heavy frameworks (vanilla JS or lightweight alternatives)
- WebGL 2.0 for 3D rendering (Three.js acceptable)

## Out of Scope

- User accounts/authentication
- Server-side processing
- Audio file upload (microphone only for F-1)
- Multiple visualizer types (covered in F-2)
- UI controls for visualizer settings (covered in F-3)

## Success Criteria

- [ ] Page loads and displays a 3D canvas
- [ ] Microphone permission flow works correctly
- [ ] Audio input is captured and analyzed
- [ ] Canvas renders at 30+ FPS
- [ ] Deploys successfully to Netlify
- [ ] Works offline after initial load
