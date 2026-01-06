import * as THREE from 'three';
import type { AudioData, ColorTheme } from '../types';
import { BaseVisualizer } from './BaseVisualizer';

export class GeometricPulse extends BaseVisualizer {
  readonly id = 'geometric-pulse';
  readonly name = 'Geometric Pulse';
  readonly description = 'Rotating polyhedra that scale and morph with beat';

  private shapes: THREE.Mesh[] = [];
  private originalVertices: Float32Array[] = [];
  private time = 0;
  private beatPulse = 0;
  private themeHues = [0.5, 0.83, 0.17]; // cyan, magenta, yellow

  protected onThemeChange(theme: ColorTheme): void {
    const colors = [theme.primary, theme.secondary, theme.accent];
    this.themeHues = colors.map((c) => {
      const color = new THREE.Color(c);
      const hsl = { h: 0, s: 0, l: 0 };
      color.getHSL(hsl);
      return hsl.h;
    });
  }

  protected onInit(): void {
    // Create nested polyhedra with different sizes and colors
    const geometries = [
      { geo: new THREE.IcosahedronGeometry(1, 1), color: 0x00ffff, size: 1.5 },
      { geo: new THREE.DodecahedronGeometry(1, 0), color: 0xff00ff, size: 1.0 },
      { geo: new THREE.OctahedronGeometry(1, 0), color: 0xffff00, size: 0.6 },
    ];

    geometries.forEach((config) => {
      const material = new THREE.MeshBasicMaterial({
        color: config.color,
        wireframe: true,
        transparent: true,
        opacity: 0.8,
      });

      const mesh = new THREE.Mesh(config.geo, material);
      mesh.scale.setScalar(config.size);

      // Store original vertices for displacement effect
      const posAttr = config.geo.attributes.position;
      if (posAttr) {
        this.originalVertices.push(new Float32Array(posAttr.array as Float32Array));
      }

      this.shapes.push(mesh);
      this.group.add(mesh);
    });

    // Position camera
    if (this.camera) {
      this.camera.position.set(0, 0, 5);
      this.camera.lookAt(0, 0, 0);
    }
  }

  protected onRender(audioData: AudioData, deltaTime: number): void {
    const { bass, mid, treble, isBeat, volume } = audioData;
    this.time += deltaTime;

    // Beat pulse effect
    if (isBeat) {
      this.beatPulse = 1.0;
    }
    this.beatPulse *= 0.9;

    const baseScales = [1.5, 1.0, 0.6];

    this.shapes.forEach((mesh, index) => {
      const material = mesh.material as THREE.MeshBasicMaterial;
      const geometry = mesh.geometry;
      const originalVerts = this.originalVertices[index];

      // Scale based on bass and beat
      const baseScale = baseScales[index] ?? 1;
      const scaleMultiplier = 1 + bass * 0.5 + this.beatPulse * 0.3;
      mesh.scale.setScalar(baseScale * scaleMultiplier);

      // Rotation based on mid and index (each rotates differently)
      const rotSpeed = 0.5 + mid * 2;
      if (index === 0) {
        mesh.rotation.x += deltaTime * rotSpeed;
        mesh.rotation.y += deltaTime * rotSpeed * 0.5;
      } else if (index === 1) {
        mesh.rotation.y += deltaTime * rotSpeed;
        mesh.rotation.z += deltaTime * rotSpeed * 0.3;
      } else {
        mesh.rotation.z += deltaTime * rotSpeed;
        mesh.rotation.x += deltaTime * rotSpeed * 0.7;
      }

      // Toggle wireframe based on treble
      material.wireframe = treble < 0.5;

      // Vertex displacement on beat
      if (this.beatPulse > 0.1 && originalVerts) {
        const positions = geometry.attributes.position;
        if (positions) {
          const posArray = positions.array as Float32Array;

          for (let i = 0; i < posArray.length; i += 3) {
            const ox = originalVerts[i] ?? 0;
            const oy = originalVerts[i + 1] ?? 0;
            const oz = originalVerts[i + 2] ?? 0;

            const dist = Math.sqrt(ox * ox + oy * oy + oz * oz);
            const displacement = this.beatPulse * 0.2 * (1 + Math.sin(this.time * 10 + i));

            if (dist > 0) {
              posArray[i] = ox + (ox / dist) * displacement;
              posArray[i + 1] = oy + (oy / dist) * displacement;
              posArray[i + 2] = oz + (oz / dist) * displacement;
            }
          }

          positions.needsUpdate = true;
        }
      } else if (originalVerts) {
        // Reset vertices when not pulsing
        const positions = geometry.attributes.position;
        if (positions) {
          const posArray = positions.array as Float32Array;
          posArray.set(originalVerts);
          positions.needsUpdate = true;
        }
      }

      // Color shift based on volume - use theme hues
      const hue = (this.themeHues[index] ?? 0.5) + volume * 0.1;
      material.color.setHSL(hue, 0.9, 0.5 + volume * 0.3);
    });
  }

  protected onIdle(deltaTime: number): void {
    this.time += deltaTime;
    const baseScales = [1.5, 1.0, 0.6];

    this.shapes.forEach((mesh, index) => {
      // Gentle rotation
      const rotSpeed = 0.2;
      if (index === 0) {
        mesh.rotation.x += deltaTime * rotSpeed;
        mesh.rotation.y += deltaTime * rotSpeed * 0.3;
      } else if (index === 1) {
        mesh.rotation.y += deltaTime * rotSpeed;
        mesh.rotation.z += deltaTime * rotSpeed * 0.2;
      } else {
        mesh.rotation.z += deltaTime * rotSpeed;
        mesh.rotation.x += deltaTime * rotSpeed * 0.4;
      }

      // Gentle breathing scale
      const breathe = 1 + Math.sin(this.time * 0.5 + index) * 0.05;
      const baseScale = baseScales[index] ?? 1;
      mesh.scale.setScalar(baseScale * breathe);
    });
  }

  protected onDispose(): void {
    this.shapes = [];
    this.originalVertices = [];
  }
}
