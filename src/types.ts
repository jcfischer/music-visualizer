export interface AudioData {
  frequencyBins: Float32Array;
  timeDomainData: Float32Array;
  volume: number;
  bass: number;
  mid: number;
  treble: number;
  isBeat: boolean;
}

export type AppStatus = 'loading' | 'ready' | 'running' | 'error';
export type MicrophonePermission = 'pending' | 'granted' | 'denied';

export interface AppState {
  status: AppStatus;
  error: string | null;
  microphonePermission: MicrophonePermission;
  fps: number;
}

export const EMPTY_AUDIO_DATA: AudioData = {
  frequencyBins: new Float32Array(128),
  timeDomainData: new Float32Array(128),
  volume: 0,
  bass: 0,
  mid: 0,
  treble: 0,
  isBeat: false,
};

// Visualizer Types
import type * as THREE from 'three';

export interface VisualizerMetadata {
  id: string;
  name: string;
  description: string;
}

export interface Visualizer extends VisualizerMetadata {
  init(scene: THREE.Scene, camera: THREE.Camera): void;
  render(audioData: AudioData, deltaTime: number): void;
  dispose(): void;
  transitionIn(): Promise<void>;
  transitionOut(): Promise<void>;
}

export interface VisualizerState {
  current: Visualizer | null;
  index: number;
  available: VisualizerMetadata[];
  autoCycle: boolean;
  cycleInterval: number;
  lastSwitch: number;
  transitioning: boolean;
}

export type VisualizerInput =
  | { type: 'next' }
  | { type: 'previous' }
  | { type: 'select'; index: number }
  | { type: 'toggleAutoCycle' };

// UI Types (F-3)
export type ThemeId = 'default' | 'neon' | 'sunset' | 'ocean' | 'monochrome' | 'fire';

export interface ColorTheme {
  id: ThemeId;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
}

export interface UserSettings {
  sensitivity: number;      // 0.5 - 2.0, default 1.0
  autoCycle: boolean;       // default false
  cycleInterval: number;    // ms, default 30000
  theme: ThemeId;           // default 'default'
  showStats: boolean;       // default false
}

export interface UIState {
  panelOpen: boolean;
  panelTimeout: number | null;
  statsVisible: boolean;
  isFullscreen: boolean;
}

export type UIInput =
  | { type: 'togglePanel' }
  | { type: 'toggleFullscreen' }
  | { type: 'toggleStats' }
  | { type: 'hideUI' }
  | { type: 'setSensitivity'; value: number }
  | { type: 'setTheme'; theme: ThemeId }
  | { type: 'setCycleInterval'; interval: number };

export const STORAGE_KEY = 'music-visualizer-settings';

export const DEFAULT_SETTINGS: UserSettings = {
  sensitivity: 1.0,
  autoCycle: false,
  cycleInterval: 30000,
  theme: 'default',
  showStats: false,
};
