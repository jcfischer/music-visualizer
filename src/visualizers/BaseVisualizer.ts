import * as THREE from 'three';
import type { AudioData, ColorTheme, Visualizer } from '../types';

export abstract class BaseVisualizer implements Visualizer {
  abstract readonly id: string;
  abstract readonly name: string;
  abstract readonly description: string;

  protected scene: THREE.Scene | null = null;
  protected camera: THREE.Camera | null = null;
  protected group: THREE.Group;
  protected isActive = false;
  protected currentTheme: ColorTheme | null = null;
  private silenceTime = 0;
  private readonly silenceThreshold = 0.02;
  private readonly silenceDelay = 2000; // ms before idle mode

  constructor() {
    this.group = new THREE.Group();
  }

  init(scene: THREE.Scene, camera: THREE.Camera): void {
    this.scene = scene;
    this.camera = camera;
    this.scene.add(this.group);
    this.isActive = true;
    this.onInit();
  }

  protected abstract onInit(): void;
  protected abstract onRender(audioData: AudioData, deltaTime: number): void;
  protected abstract onDispose(): void;

  protected onIdle(_deltaTime: number): void {
    // Default idle animation - can be overridden
  }

  setTheme(theme: ColorTheme): void {
    this.currentTheme = theme;
    this.onThemeChange(theme);
  }

  protected onThemeChange(_theme: ColorTheme): void {
    // Override in subclasses to apply theme colors
  }

  render(audioData: AudioData, deltaTime: number): void {
    if (!this.isActive) return;

    // Track silence for idle state
    if (audioData.volume < this.silenceThreshold) {
      this.silenceTime += deltaTime * 1000;
    } else {
      this.silenceTime = 0;
    }

    const isIdle = this.silenceTime > this.silenceDelay;

    if (isIdle) {
      this.onIdle(deltaTime);
    } else {
      this.onRender(audioData, deltaTime);
    }
  }

  dispose(): void {
    this.isActive = false;
    this.onDispose();

    // Clean up all objects in the group
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      } else if (obj instanceof THREE.Points) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          (obj.material as THREE.Material)?.dispose();
        }
      }
    });

    if (this.scene) {
      this.scene.remove(this.group);
    }

    this.group.clear();
    this.scene = null;
    this.camera = null;
  }

  async transitionIn(): Promise<void> {
    return new Promise((resolve) => {
      this.group.visible = true;

      // Animate opacity from 0 to 1
      const duration = 500;
      const start = performance.now();

      const animate = () => {
        const elapsed = performance.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        const opacity = this.easeOutCubic(progress);

        this.setGroupOpacity(opacity);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };

      this.setGroupOpacity(0);
      animate();
    });
  }

  async transitionOut(): Promise<void> {
    return new Promise((resolve) => {
      const duration = 500;
      const start = performance.now();

      const animate = () => {
        const elapsed = performance.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        const opacity = 1 - this.easeOutCubic(progress);

        this.setGroupOpacity(opacity);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          this.group.visible = false;
          resolve();
        }
      };

      animate();
    });
  }

  protected setGroupOpacity(opacity: number): void {
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        const mat = obj.material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => {
            if ('opacity' in m) {
              m.opacity = opacity;
              m.transparent = true;
            }
          });
        } else if ('opacity' in mat) {
          mat.opacity = opacity;
          mat.transparent = true;
        }
      }
    });
  }

  private easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }
}
