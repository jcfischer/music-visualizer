import * as THREE from 'three';
import type { AudioData, ColorTheme, Visualizer, VisualizerMetadata, VisualizerInput } from '../types';

type StateChangeCallback = (state: VisualizerManagerState) => void;

export interface VisualizerManagerState {
  currentIndex: number;
  currentName: string;
  autoCycle: boolean;
  transitioning: boolean;
  availableVisualizers: VisualizerMetadata[];
}

export class VisualizerManager {
  private visualizers: Visualizer[] = [];
  private currentIndex = -1;
  private scene: THREE.Scene;
  private camera: THREE.Camera;
  private autoCycle = false;
  private cycleInterval = 30000; // 30 seconds
  private cycleTimer: ReturnType<typeof setTimeout> | null = null;
  private transitioning = false;
  private listeners: Set<StateChangeCallback> = new Set();

  constructor(scene: THREE.Scene, camera: THREE.Camera) {
    this.scene = scene;
    this.camera = camera;
  }

  register(visualizer: Visualizer): void {
    this.visualizers.push(visualizer);
  }

  registerAll(visualizers: Visualizer[]): void {
    visualizers.forEach((v) => this.register(v));
  }

  async start(): Promise<void> {
    if (this.visualizers.length === 0) {
      throw new Error('No visualizers registered');
    }
    await this.switchTo(0);
  }

  getState(): VisualizerManagerState {
    const currentVisualizer = this.currentIndex >= 0 ? this.visualizers[this.currentIndex] : undefined;
    return {
      currentIndex: this.currentIndex,
      currentName: currentVisualizer?.name ?? '',
      autoCycle: this.autoCycle,
      transitioning: this.transitioning,
      availableVisualizers: this.visualizers.map((v) => ({
        id: v.id,
        name: v.name,
        description: v.description,
      })),
    };
  }

  subscribe(callback: StateChangeCallback): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private notify(): void {
    const state = this.getState();
    this.listeners.forEach((cb) => cb(state));
  }

  handleInput(input: VisualizerInput): void {
    if (this.transitioning) return;

    switch (input.type) {
      case 'next':
        this.next();
        break;
      case 'previous':
        this.previous();
        break;
      case 'select':
        this.switchTo(input.index);
        break;
      case 'toggleAutoCycle':
        this.toggleAutoCycle();
        break;
    }
  }

  async next(): Promise<void> {
    if (this.transitioning || this.visualizers.length === 0) return;
    const nextIndex = (this.currentIndex + 1) % this.visualizers.length;
    await this.switchTo(nextIndex);
  }

  async previous(): Promise<void> {
    if (this.transitioning || this.visualizers.length === 0) return;
    const prevIndex = (this.currentIndex - 1 + this.visualizers.length) % this.visualizers.length;
    await this.switchTo(prevIndex);
  }

  async switchTo(index: number): Promise<void> {
    if (index < 0 || index >= this.visualizers.length) return;
    if (index === this.currentIndex) return;
    if (this.transitioning) return;

    this.transitioning = true;
    this.notify();

    // Transition out current visualizer
    if (this.currentIndex >= 0) {
      const current = this.visualizers[this.currentIndex];
      if (current) {
        await current.transitionOut();
        current.dispose();
      }
    }

    // Set new index
    this.currentIndex = index;

    // Initialize and transition in new visualizer
    const next = this.visualizers[this.currentIndex];
    if (next) {
      next.init(this.scene, this.camera);
      await next.transitionIn();
    }

    this.transitioning = false;

    // Reset auto-cycle timer
    if (this.autoCycle) {
      this.resetCycleTimer();
    }

    this.notify();
  }

  toggleAutoCycle(): void {
    this.autoCycle = !this.autoCycle;

    if (this.autoCycle) {
      this.resetCycleTimer();
    } else {
      this.clearCycleTimer();
    }

    this.notify();
  }

  setAutoCycle(enabled: boolean): void {
    if (this.autoCycle === enabled) return;
    this.autoCycle = enabled;

    if (enabled) {
      this.resetCycleTimer();
    } else {
      this.clearCycleTimer();
    }

    this.notify();
  }

  setCycleInterval(ms: number): void {
    this.cycleInterval = ms;
    if (this.autoCycle) {
      this.resetCycleTimer();
    }
  }

  getVisualizers(): Visualizer[] {
    return this.visualizers;
  }

  getCurrentVisualizer(): Visualizer | null {
    return this.currentIndex >= 0 ? this.visualizers[this.currentIndex] ?? null : null;
  }

  applyThemeToAll(theme: ColorTheme): void {
    this.visualizers.forEach((v) => {
      if ('setTheme' in v && typeof v.setTheme === 'function') {
        v.setTheme(theme);
      }
    });
  }

  private resetCycleTimer(): void {
    this.clearCycleTimer();
    this.cycleTimer = setTimeout(() => {
      this.next();
    }, this.cycleInterval);
  }

  private clearCycleTimer(): void {
    if (this.cycleTimer) {
      clearTimeout(this.cycleTimer);
      this.cycleTimer = null;
    }
  }

  render(audioData: AudioData, deltaTime: number): void {
    if (this.currentIndex >= 0 && !this.transitioning) {
      const current = this.visualizers[this.currentIndex];
      current?.render(audioData, deltaTime);
    }
  }

  dispose(): void {
    this.clearCycleTimer();
    if (this.currentIndex >= 0) {
      const current = this.visualizers[this.currentIndex];
      current?.dispose();
    }
    this.visualizers = [];
    this.currentIndex = -1;
    this.listeners.clear();
  }
}
