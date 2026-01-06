# Music Visualizer

[![Netlify Status](https://api.netlify.com/api/v1/badges/26711de1-59a8-4cf3-85d5-21bc3ba6ab05/deploy-status)](https://app.netlify.com/projects/inv-music/deploys)

**[Live Demo](https://visualize.invisible.ch)**

A real-time audio visualizer that transforms microphone input into stunning 3D visuals. Built with Three.js and TypeScript.

## Features

- **5 Visualizers**: Nebula, Waveform Canyon, Geometric Pulse, Aurora, and Digital Rain
- **Real-time Audio Analysis**: Frequency bins, beat detection, bass/mid/treble separation
- **6 Color Themes**: Default, Neon, Sunset, Ocean, Monochrome, and Fire
- **Settings Panel**: Adjust sensitivity, enable auto-cycle, customize themes
- **Keyboard Controls**: Navigate visualizers, toggle fullscreen, show stats
- **Responsive**: Works on desktop browsers with microphone access

## Requirements

- Modern browser with WebGL and Web Audio API support
- Microphone access

## Development

```bash
# Install dependencies
bun install

# Start dev server
bun run dev

# Type check
bun run typecheck

# Build for production
bun run build

# Preview production build
bun run preview
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `←` `→` | Previous/Next visualizer |
| `Space` | Toggle auto-cycle |
| `F` | Toggle fullscreen |
| `S` | Toggle stats overlay |
| `H` | Hide/show UI |
| `Esc` | Close settings panel |

## Tech Stack

- TypeScript
- Three.js
- Vite
- Web Audio API

## Deployment

Configured for Netlify deployment. Build output goes to `dist/`.

## License

MIT
