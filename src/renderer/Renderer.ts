import * as THREE from 'three';
import type { AudioData } from '../types';
import { VisualizerManager, type VisualizerManagerState } from '../visualizers';

type VisualizerStateCallback = (state: VisualizerManagerState) => void;

export class Renderer {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private visualizerManager: VisualizerManager;
  private lastTime = 0;

  constructor(canvas: HTMLCanvasElement) {
    if (!this.isWebGLSupported()) {
      throw new Error('WebGL is not supported in this browser');
    }

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000);

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.z = 5;

    this.visualizerManager = new VisualizerManager(this.scene, this.camera);

    this.handleResize();
    window.addEventListener('resize', this.handleResize);
  }

  getVisualizerManager(): VisualizerManager {
    return this.visualizerManager;
  }

  subscribeToVisualizerState(callback: VisualizerStateCallback): () => void {
    return this.visualizerManager.subscribe(callback);
  }

  private isWebGLSupported(): boolean {
    try {
      const canvas = document.createElement('canvas');
      return !!(window.WebGL2RenderingContext && canvas.getContext('webgl2'));
    } catch {
      return false;
    }
  }

  private handleResize = (): void => {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  render(audioData: AudioData, time: number): void {
    // Calculate delta time
    const deltaTime = this.lastTime > 0 ? (time - this.lastTime) / 1000 : 0.016;
    this.lastTime = time;

    // Delegate to visualizer manager
    this.visualizerManager.render(audioData, deltaTime);

    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    window.removeEventListener('resize', this.handleResize);
    this.visualizerManager.dispose();
    this.renderer.dispose();
  }
}
