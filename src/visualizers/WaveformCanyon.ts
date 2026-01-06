import * as THREE from 'three';
import type { AudioData, ColorTheme } from '../types';
import { BaseVisualizer } from './BaseVisualizer';

export class WaveformCanyon extends BaseVisualizer {
  readonly id = 'waveform-canyon';
  readonly name = 'Waveform Canyon';
  readonly description = '3D terrain generated from audio waveform';

  private terrain: THREE.Mesh | null = null;
  private geometry: THREE.PlaneGeometry | null = null;
  private material: THREE.ShaderMaterial | null = null;
  private cameraZ = 0;
  private time = 0;
  private readonly segmentsX = 128;
  private readonly segmentsZ = 64;
  private themeHue = 0.75; // Default purple/pink

  protected onThemeChange(theme: ColorTheme): void {
    const color = new THREE.Color(theme.primary);
    const hsl = { h: 0, s: 0, l: 0 };
    color.getHSL(hsl);
    this.themeHue = hsl.h;

    // Update material colors if it exists
    if (this.material) {
      const uniforms = this.material.uniforms;
      const bg = new THREE.Color(theme.background);
      if (uniforms.colorLow) uniforms.colorLow.value = bg;
      if (uniforms.colorMid) uniforms.colorMid.value = new THREE.Color(theme.secondary);
      if (uniforms.colorHigh) uniforms.colorHigh.value = new THREE.Color(theme.primary);
    }
  }

  protected onInit(): void {
    // Create terrain geometry
    this.geometry = new THREE.PlaneGeometry(20, 30, this.segmentsX, this.segmentsZ);
    this.geometry.rotateX(-Math.PI / 2);

    // Custom shader for height-based coloring
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        colorLow: { value: new THREE.Color(0x1a0a2e) },
        colorMid: { value: new THREE.Color(0x4a148c) },
        colorHigh: { value: new THREE.Color(0xff4081) },
      },
      vertexShader: `
        varying float vHeight;
        varying vec2 vUv;

        void main() {
          vHeight = position.y;
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 colorLow;
        uniform vec3 colorMid;
        uniform vec3 colorHigh;
        varying float vHeight;
        varying vec2 vUv;

        void main() {
          float h = clamp(vHeight / 3.0, 0.0, 1.0);
          vec3 color;
          if (h < 0.5) {
            color = mix(colorLow, colorMid, h * 2.0);
          } else {
            color = mix(colorMid, colorHigh, (h - 0.5) * 2.0);
          }

          // Add fog effect based on UV (distance)
          float fog = smoothstep(0.0, 1.0, vUv.y);
          color = mix(color, colorLow * 0.5, fog * 0.7);

          gl_FragColor = vec4(color, 1.0);
        }
      `,
      side: THREE.DoubleSide,
      transparent: true,
    });

    this.terrain = new THREE.Mesh(this.geometry, this.material);
    this.terrain.position.y = -2;
    this.group.add(this.terrain);

    // Add fog
    if (this.scene) {
      this.scene.fog = new THREE.FogExp2(0x0a0a0f, 0.08);
    }

    // Position camera for canyon fly-through
    if (this.camera) {
      this.camera.position.set(0, 1, 0);
      this.camera.lookAt(0, 0, -10);
    }
  }

  protected onRender(audioData: AudioData, deltaTime: number): void {
    if (!this.terrain || !this.geometry || !this.camera) return;

    const { frequencyBins, bass, volume, isBeat } = audioData;
    this.time += deltaTime;

    // Move camera forward through canyon
    const speed = 3 + volume * 5;
    this.cameraZ -= speed * deltaTime;

    // Update terrain vertices based on audio
    const positions = this.geometry.attributes.position;
    if (!positions) return;

    const binCount = frequencyBins.length;

    for (let i = 0; i <= this.segmentsX; i++) {
      for (let j = 0; j <= this.segmentsZ; j++) {
        const idx = i + j * (this.segmentsX + 1);

        // Map X position to frequency bin
        const binIndex = Math.floor((i / this.segmentsX) * binCount);
        const binValue = frequencyBins[binIndex] ?? 0;

        // Calculate z position relative to camera
        const zPos = j * (30 / this.segmentsZ) - 15 + this.cameraZ;

        // Base terrain height from frequency with some noise
        let height = binValue * 4;

        // Add wave pattern
        height += Math.sin(i * 0.2 + this.time * 2) * 0.3;
        height += Math.sin(zPos * 0.3 + this.time) * 0.2;

        // Beat spike
        if (isBeat && j < 10) {
          height += (1 - j / 10) * bass * 2;
        }

        positions.setY(idx, height);
        positions.setZ(idx, zPos);
      }
    }

    positions.needsUpdate = true;
    this.geometry.computeVertexNormals();

    // Update shader uniforms
    if (this.material) {
      const uniforms = this.material.uniforms;
      if (uniforms.time) uniforms.time.value = this.time;

      // Shift colors with bass using theme hue
      const hue = this.themeHue + bass * 0.1;
      if (uniforms.colorHigh) (uniforms.colorHigh.value as THREE.Color).setHSL(hue, 0.8, 0.6);
    }

    // Keep terrain looping
    if (this.cameraZ < -30) {
      this.cameraZ = 0;
    }
  }

  protected onIdle(deltaTime: number): void {
    if (!this.terrain || !this.geometry || !this.camera) return;

    this.time += deltaTime;

    // Slow movement
    this.cameraZ -= 0.5 * deltaTime;

    // Gentle wave animation
    const positions = this.geometry.attributes.position;
    if (!positions) return;

    for (let i = 0; i <= this.segmentsX; i++) {
      for (let j = 0; j <= this.segmentsZ; j++) {
        const idx = i + j * (this.segmentsX + 1);
        const zPos = j * (30 / this.segmentsZ) - 15 + this.cameraZ;

        let height = Math.sin(i * 0.15 + this.time) * 0.3;
        height += Math.sin(zPos * 0.2 + this.time * 0.5) * 0.2;

        positions.setY(idx, height);
        positions.setZ(idx, zPos);
      }
    }

    positions.needsUpdate = true;

    if (this.cameraZ < -30) {
      this.cameraZ = 0;
    }
  }

  protected onDispose(): void {
    if (this.scene) {
      this.scene.fog = null;
    }
    this.terrain = null;
    this.geometry = null;
    this.material = null;
  }
}
