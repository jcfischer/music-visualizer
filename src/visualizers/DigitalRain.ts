import * as THREE from 'three';
import type { AudioData, ColorTheme } from '../types';
import { BaseVisualizer } from './BaseVisualizer';

export class DigitalRain extends BaseVisualizer {
  readonly id = 'digital-rain';
  readonly name = 'Digital Rain';
  readonly description = 'Matrix-style falling particles that react to audio';

  private particles: THREE.Points | null = null;
  private particleCount = 2000;
  private positions: Float32Array | null = null;
  private velocities: Float32Array | null = null;
  private colors: Float32Array | null = null;
  private sizes: Float32Array | null = null;
  private time = 0;
  private flashIntensity = 0;
  private themeColor = new THREE.Color(0x00ff00);

  private readonly columns = 50;
  private readonly width = 15;
  private readonly height = 12;
  private readonly depth = 8;

  protected onThemeChange(theme: ColorTheme): void {
    this.themeColor = new THREE.Color(theme.primary);
  }

  protected onInit(): void {
    const geometry = new THREE.BufferGeometry();

    this.positions = new Float32Array(this.particleCount * 3);
    this.velocities = new Float32Array(this.particleCount);
    this.colors = new Float32Array(this.particleCount * 3);
    this.sizes = new Float32Array(this.particleCount);

    // Initialize particles in column grid
    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;

      // Grid position with some randomness
      const col = i % this.columns;
      const x = (col / this.columns - 0.5) * this.width + (Math.random() - 0.5) * 0.3;
      const y = Math.random() * this.height - this.height / 2;
      const z = (Math.random() - 0.5) * this.depth;

      this.positions[i3] = x;
      this.positions[i3 + 1] = y;
      this.positions[i3 + 2] = z;

      // Random fall velocity
      this.velocities[i] = 1 + Math.random() * 2;

      // Green color with variation
      const brightness = 0.3 + Math.random() * 0.7;
      this.colors[i3] = 0.1 * brightness;     // R
      this.colors[i3 + 1] = brightness;        // G
      this.colors[i3 + 2] = 0.2 * brightness;  // B

      // Random sizes
      this.sizes[i] = 0.05 + Math.random() * 0.1;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(this.sizes, 1));

    // Custom shader for size attenuation
    const material = new THREE.ShaderMaterial({
      uniforms: {
        flashIntensity: { value: 0 },
      },
      vertexShader: `
        attribute float size;
        varying vec3 vColor;

        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (300.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform float flashIntensity;
        varying vec3 vColor;

        void main() {
          // Circular point
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;

          float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
          vec3 color = vColor + vec3(flashIntensity * 0.5);

          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.particles = new THREE.Points(geometry, material);
    this.group.add(this.particles);

    // Position camera
    if (this.camera) {
      this.camera.position.set(0, 0, 8);
      this.camera.lookAt(0, 0, 0);
    }
  }

  protected onRender(audioData: AudioData, deltaTime: number): void {
    if (!this.particles || !this.positions || !this.velocities || !this.colors || !this.sizes) return;

    const { volume, bass, treble, isBeat } = audioData;
    this.time += deltaTime;

    // Beat flash
    if (isBeat) {
      this.flashIntensity = 1.0;
    }
    this.flashIntensity *= 0.85;

    const material = this.particles.material as THREE.ShaderMaterial;
    if (material.uniforms.flashIntensity) {
      material.uniforms.flashIntensity.value = this.flashIntensity;
    }

    // Speed multiplier based on volume
    const speedMultiplier = 1 + volume * 3 + bass * 2;

    const pos = this.positions;
    const vel = this.velocities;
    const col = this.colors;
    const sz = this.sizes;

    // Update particles
    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;

      // Fall down
      const yPos = (pos[i3 + 1] ?? 0) - (vel[i] ?? 0) * speedMultiplier * deltaTime;
      pos[i3 + 1] = yPos;

      // Wrap around at bottom
      if (yPos < -this.height / 2) {
        pos[i3 + 1] = this.height / 2;

        // Randomize X slightly on wrap
        const column = i % this.columns;
        pos[i3] = (column / this.columns - 0.5) * this.width + (Math.random() - 0.5) * 0.3;
      }

      // Brightness based on position and treble - use theme color
      const heightFactor = ((pos[i3 + 1] ?? 0) + this.height / 2) / this.height;
      const brightness = 0.3 + heightFactor * 0.5 + treble * 0.2 + this.flashIntensity * 0.5;

      // Leading particles (higher up) are brighter - tinted with theme color
      col[i3] = this.themeColor.r * brightness;
      col[i3 + 1] = this.themeColor.g * brightness;
      col[i3 + 2] = this.themeColor.b * brightness + treble * 0.3;

      // Size varies with beat
      sz[i] = 0.05 + Math.random() * 0.05 + this.flashIntensity * 0.05;
    }

    // Update geometry
    const posAttr = this.particles.geometry.getAttribute('position') as THREE.BufferAttribute;
    posAttr.needsUpdate = true;

    const colorAttr = this.particles.geometry.getAttribute('color') as THREE.BufferAttribute;
    colorAttr.needsUpdate = true;

    const sizeAttr = this.particles.geometry.getAttribute('size') as THREE.BufferAttribute;
    sizeAttr.needsUpdate = true;

    // Slight camera sway
    if (this.camera) {
      this.camera.position.x = Math.sin(this.time * 0.3) * 0.5 * volume;
    }
  }

  protected onIdle(deltaTime: number): void {
    if (!this.particles || !this.positions || !this.velocities || !this.colors) return;

    this.time += deltaTime;

    const pos = this.positions;
    const vel = this.velocities;
    const col = this.colors;

    // Slow trickle
    const speedMultiplier = 0.3;

    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;

      const yPos = (pos[i3 + 1] ?? 0) - (vel[i] ?? 0) * speedMultiplier * deltaTime;
      pos[i3 + 1] = yPos;

      if (yPos < -this.height / 2) {
        pos[i3 + 1] = this.height / 2;
        const column = i % this.columns;
        pos[i3] = (column / this.columns - 0.5) * this.width + (Math.random() - 0.5) * 0.3;
      }

      // Dimmer colors in idle - use theme color
      const heightFactor = ((pos[i3 + 1] ?? 0) + this.height / 2) / this.height;
      const brightness = 0.2 + heightFactor * 0.3;
      col[i3] = this.themeColor.r * brightness * 0.7;
      col[i3 + 1] = this.themeColor.g * brightness * 0.7;
      col[i3 + 2] = this.themeColor.b * brightness * 0.7;
    }

    const posAttr = this.particles.geometry.getAttribute('position') as THREE.BufferAttribute;
    posAttr.needsUpdate = true;

    const colorAttr = this.particles.geometry.getAttribute('color') as THREE.BufferAttribute;
    colorAttr.needsUpdate = true;
  }

  protected onDispose(): void {
    this.particles = null;
    this.positions = null;
    this.velocities = null;
    this.colors = null;
    this.sizes = null;
  }
}
