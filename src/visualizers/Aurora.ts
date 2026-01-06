import * as THREE from 'three';
import type { AudioData, ColorTheme } from '../types';
import { BaseVisualizer } from './BaseVisualizer';

export class Aurora extends BaseVisualizer {
  readonly id = 'aurora';
  readonly name = 'Aurora';
  readonly description = 'Flowing ribbon effect like northern lights';

  private ribbons: THREE.Mesh[] = [];
  private materials: THREE.ShaderMaterial[] = [];
  private time = 0;
  private readonly ribbonCount = 5;
  private themeColors = { h1: 0.4, h2: 0.55, h3: 0.8 };

  protected onThemeChange(theme: ColorTheme): void {
    const c1 = new THREE.Color(theme.primary);
    const c2 = new THREE.Color(theme.secondary);
    const c3 = new THREE.Color(theme.accent);
    const hsl1 = { h: 0, s: 0, l: 0 };
    const hsl2 = { h: 0, s: 0, l: 0 };
    const hsl3 = { h: 0, s: 0, l: 0 };
    c1.getHSL(hsl1);
    c2.getHSL(hsl2);
    c3.getHSL(hsl3);
    this.themeColors = { h1: hsl1.h, h2: hsl2.h, h3: hsl3.h };
  }

  protected onInit(): void {
    const vertexShader = `
      uniform float time;
      uniform float audioVolume;
      uniform float audioBass;
      uniform float audioMid;

      varying vec2 vUv;
      varying float vDisplacement;

      void main() {
        vUv = uv;

        vec3 pos = position;

        // Wave displacement
        float wave1 = sin(pos.x * 2.0 + time * 1.5) * 0.5;
        float wave2 = sin(pos.x * 3.0 - time * 1.0) * 0.3;
        float wave3 = cos(pos.x * 1.5 + time * 0.8) * 0.4;

        // Audio-reactive displacement
        float audioWave = sin(pos.x * 4.0 + time * 2.0) * audioBass * 0.8;
        audioWave += cos(pos.x * 6.0 - time * 1.5) * audioMid * 0.5;

        pos.y += wave1 + wave2 + wave3 + audioWave;
        pos.z += sin(pos.x * 2.5 + time) * 0.3 * (1.0 + audioVolume);

        vDisplacement = (wave1 + wave2 + audioWave) * 0.5 + 0.5;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const fragmentShader = `
      uniform float time;
      uniform vec3 color1;
      uniform vec3 color2;
      uniform vec3 color3;
      uniform float audioTreble;

      varying vec2 vUv;
      varying float vDisplacement;

      void main() {
        // Gradient based on UV and displacement
        float t = vUv.x + vDisplacement * 0.3 + sin(time * 0.5) * 0.1;
        t = fract(t);

        vec3 color;
        if (t < 0.33) {
          color = mix(color1, color2, t * 3.0);
        } else if (t < 0.66) {
          color = mix(color2, color3, (t - 0.33) * 3.0);
        } else {
          color = mix(color3, color1, (t - 0.66) * 3.0);
        }

        // Brightness variation
        float brightness = 0.7 + vDisplacement * 0.3 + audioTreble * 0.3;
        color *= brightness;

        // Alpha falloff at edges
        float alpha = smoothstep(0.0, 0.1, vUv.y) * smoothstep(1.0, 0.9, vUv.y);
        alpha *= 0.6 + audioTreble * 0.2;

        gl_FragColor = vec4(color, alpha);
      }
    `;

    // Create multiple ribbon layers
    for (let i = 0; i < this.ribbonCount; i++) {
      const geometry = new THREE.PlaneGeometry(12, 2, 64, 8);

      const material = new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          audioVolume: { value: 0 },
          audioBass: { value: 0 },
          audioMid: { value: 0 },
          audioTreble: { value: 0 },
          color1: { value: new THREE.Color(0x00ff88) },
          color2: { value: new THREE.Color(0x0088ff) },
          color3: { value: new THREE.Color(0xff00ff) },
        },
        vertexShader,
        fragmentShader,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });

      const mesh = new THREE.Mesh(geometry, material);

      // Position each ribbon at different heights and depths
      mesh.position.y = -1 + i * 0.8;
      mesh.position.z = -2 - i * 0.5;
      mesh.rotation.x = -0.2 + i * 0.1;

      this.ribbons.push(mesh);
      this.materials.push(material);
      this.group.add(mesh);
    }

    // Position camera
    if (this.camera) {
      this.camera.position.set(0, 1, 6);
      this.camera.lookAt(0, 0, 0);
    }
  }

  protected onRender(audioData: AudioData, deltaTime: number): void {
    const { volume, bass, mid, treble, isBeat } = audioData;
    this.time += deltaTime;

    this.materials.forEach((material, index) => {
      const uniforms = material.uniforms;
      // Update audio uniforms
      if (uniforms.time) uniforms.time.value = this.time + index * 0.5;
      if (uniforms.audioVolume) uniforms.audioVolume.value = volume;
      if (uniforms.audioBass) uniforms.audioBass.value = bass;
      if (uniforms.audioMid) uniforms.audioMid.value = mid;
      if (uniforms.audioTreble) uniforms.audioTreble.value = treble;

      // Shift colors based on audio and theme
      const hueShift = volume * 0.1 + index * 0.1;
      if (uniforms.color1) (uniforms.color1.value as THREE.Color).setHSL(this.themeColors.h1 + hueShift, 0.8, 0.5);
      if (uniforms.color2) (uniforms.color2.value as THREE.Color).setHSL(this.themeColors.h2 + hueShift, 0.9, 0.5);
      if (uniforms.color3) (uniforms.color3.value as THREE.Color).setHSL(this.themeColors.h3 + hueShift, 0.7, 0.5);
    });

    // Move ribbons slightly based on beat
    if (isBeat) {
      this.ribbons.forEach((ribbon, index) => {
        ribbon.position.z += 0.1 * (index % 2 === 0 ? 1 : -1);
      });
    }

    // Settle ribbons back to original positions
    this.ribbons.forEach((ribbon, index) => {
      const targetZ = -2 - index * 0.5;
      ribbon.position.z += (targetZ - ribbon.position.z) * 0.1;
    });
  }

  protected onIdle(deltaTime: number): void {
    this.time += deltaTime;

    this.materials.forEach((material, index) => {
      const uniforms = material.uniforms;
      if (uniforms.time) uniforms.time.value = this.time + index * 0.5;
      if (uniforms.audioVolume) uniforms.audioVolume.value = 0.1;
      if (uniforms.audioBass) uniforms.audioBass.value = 0;
      if (uniforms.audioMid) uniforms.audioMid.value = 0;
      if (uniforms.audioTreble) uniforms.audioTreble.value = 0;

      // Slow color cycle based on theme
      const hueOffset = (this.time * 0.05 + index * 0.1) % 0.2 - 0.1;
      if (uniforms.color1) (uniforms.color1.value as THREE.Color).setHSL(this.themeColors.h1 + hueOffset, 0.7, 0.4);
      if (uniforms.color2) (uniforms.color2.value as THREE.Color).setHSL(this.themeColors.h2 + hueOffset, 0.8, 0.4);
      if (uniforms.color3) (uniforms.color3.value as THREE.Color).setHSL(this.themeColors.h3 + hueOffset, 0.6, 0.4);
    });
  }

  protected onDispose(): void {
    this.ribbons = [];
    this.materials = [];
  }
}
