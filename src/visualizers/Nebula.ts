import * as THREE from 'three';
import type { AudioData, ColorTheme } from '../types';
import { BaseVisualizer } from './BaseVisualizer';

export class Nebula extends BaseVisualizer {
  readonly id = 'nebula';
  readonly name = 'Nebula';
  readonly description = 'Particle cloud that swirls and pulses with music';

  private particles: THREE.Points | null = null;
  private particleCount = 8000;
  private positions: Float32Array | null = null;
  private velocities: Float32Array | null = null;
  private originalPositions: Float32Array | null = null;
  private colors: Float32Array | null = null;
  private time = 0;
  private burstStrength = 0;
  private themeHue = 0.7; // Default purple hue

  protected onThemeChange(theme: ColorTheme): void {
    // Extract hue from primary color for particle coloring
    const color = new THREE.Color(theme.primary);
    const hsl = { h: 0, s: 0, l: 0 };
    color.getHSL(hsl);
    this.themeHue = hsl.h;
  }

  protected onInit(): void {
    const geometry = new THREE.BufferGeometry();

    this.positions = new Float32Array(this.particleCount * 3);
    this.velocities = new Float32Array(this.particleCount * 3);
    this.originalPositions = new Float32Array(this.particleCount * 3);
    this.colors = new Float32Array(this.particleCount * 3);

    // Initialize particles in a sphere with random orbital velocities
    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;

      // Spherical distribution
      const radius = 2 + Math.random() * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      this.positions[i3] = x;
      this.positions[i3 + 1] = y;
      this.positions[i3 + 2] = z;

      this.originalPositions[i3] = x;
      this.originalPositions[i3 + 1] = y;
      this.originalPositions[i3 + 2] = z;

      // Random orbital velocity (perpendicular to radius)
      const vMag = 0.3 + Math.random() * 0.5;
      this.velocities[i3] = -y * vMag / radius;
      this.velocities[i3 + 1] = x * vMag / radius;
      this.velocities[i3 + 2] = (Math.random() - 0.5) * 0.2;

      // Purple-blue-pink color palette
      const hue = 0.7 + Math.random() * 0.2; // Purple to pink
      const color = new THREE.Color().setHSL(hue, 0.8, 0.5 + Math.random() * 0.3);
      this.colors[i3] = color.r;
      this.colors[i3 + 1] = color.g;
      this.colors[i3 + 2] = color.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.particles = new THREE.Points(geometry, material);
    this.group.add(this.particles);
  }

  protected onRender(audioData: AudioData, deltaTime: number): void {
    if (!this.particles || !this.positions || !this.velocities || !this.originalPositions || !this.colors) return;

    const { bass, mid, treble, isBeat, volume } = audioData;
    this.time += deltaTime;

    // Beat burst effect
    if (isBeat) {
      this.burstStrength = 1.0;
    }
    this.burstStrength *= 0.92; // Decay

    // Scale based on bass
    const scale = 1 + bass * 0.8;
    this.particles.scale.setScalar(scale);

    // Orbital speed based on mid frequencies
    const orbitSpeed = 0.3 + mid * 1.5;

    // Update particle positions
    const positions = this.positions;
    const velocities = this.velocities;
    const origPositions = this.originalPositions;
    const colors = this.colors;

    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;

      // Orbital motion
      const vx = (velocities[i3] ?? 0) * orbitSpeed * deltaTime;
      const vy = (velocities[i3 + 1] ?? 0) * orbitSpeed * deltaTime;
      const vz = (velocities[i3 + 2] ?? 0) * deltaTime;

      positions[i3] = (positions[i3] ?? 0) + vx;
      positions[i3 + 1] = (positions[i3 + 1] ?? 0) + vy;
      positions[i3 + 2] = (positions[i3 + 2] ?? 0) + vz;

      // Burst effect - push particles outward
      if (this.burstStrength > 0.01) {
        const ox = origPositions[i3] ?? 0;
        const oy = origPositions[i3 + 1] ?? 0;
        const oz = origPositions[i3 + 2] ?? 0;
        const dist = Math.sqrt(ox * ox + oy * oy + oz * oz);

        if (dist > 0) {
          const burstAmount = this.burstStrength * 0.3;
          positions[i3] = (positions[i3] ?? 0) + (ox / dist) * burstAmount;
          positions[i3 + 1] = (positions[i3 + 1] ?? 0) + (oy / dist) * burstAmount;
          positions[i3 + 2] = (positions[i3 + 2] ?? 0) + (oz / dist) * burstAmount;
        }
      }

      // Keep particles roughly in sphere by gentle pull toward original position
      const pullStrength = 0.02;
      const px = positions[i3] ?? 0;
      const py = positions[i3 + 1] ?? 0;
      const pz = positions[i3 + 2] ?? 0;
      positions[i3] = px + ((origPositions[i3] ?? 0) - px) * pullStrength;
      positions[i3 + 1] = py + ((origPositions[i3 + 1] ?? 0) - py) * pullStrength;
      positions[i3 + 2] = pz + ((origPositions[i3 + 2] ?? 0) - pz) * pullStrength;

      // Treble affects brightness (update colors)
      const brightness = 0.4 + treble * 0.6 + (Math.random() > 0.98 ? 0.5 : 0); // Occasional sparkle
      const hue = this.themeHue + volume * 0.15;
      const color = new THREE.Color().setHSL(hue, 0.8, brightness);
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    // Update geometry
    const posAttr = this.particles.geometry.getAttribute('position') as THREE.BufferAttribute;
    posAttr.needsUpdate = true;

    const colorAttr = this.particles.geometry.getAttribute('color') as THREE.BufferAttribute;
    colorAttr.needsUpdate = true;

    // Rotate entire nebula slowly
    this.particles.rotation.y += deltaTime * 0.1;
    this.particles.rotation.x += deltaTime * 0.05;
  }

  protected onIdle(deltaTime: number): void {
    if (!this.particles || !this.positions || !this.velocities || !this.originalPositions) return;

    this.time += deltaTime;

    const positions = this.positions;
    const velocities = this.velocities;
    const origPositions = this.originalPositions;

    // Gentle drift animation
    const driftSpeed = 0.15;

    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;

      // Slow orbital motion
      const vx = (velocities[i3] ?? 0) * driftSpeed * deltaTime;
      const vy = (velocities[i3 + 1] ?? 0) * driftSpeed * deltaTime;

      positions[i3] = (positions[i3] ?? 0) + vx;
      positions[i3 + 1] = (positions[i3 + 1] ?? 0) + vy;

      // Pull toward original
      const pullStrength = 0.01;
      const px = positions[i3] ?? 0;
      const py = positions[i3 + 1] ?? 0;
      const pz = positions[i3 + 2] ?? 0;
      positions[i3] = px + ((origPositions[i3] ?? 0) - px) * pullStrength;
      positions[i3 + 1] = py + ((origPositions[i3 + 1] ?? 0) - py) * pullStrength;
      positions[i3 + 2] = pz + ((origPositions[i3 + 2] ?? 0) - pz) * pullStrength;
    }

    const posAttr = this.particles.geometry.getAttribute('position') as THREE.BufferAttribute;
    posAttr.needsUpdate = true;

    this.particles.rotation.y += deltaTime * 0.05;
  }

  protected onDispose(): void {
    this.particles = null;
    this.positions = null;
    this.velocities = null;
    this.originalPositions = null;
    this.colors = null;
  }
}
