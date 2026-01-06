import type { AudioData } from '../types';

export class StatsOverlay {
  private element: HTMLElement;
  private fpsElement: HTMLElement;
  private bassBar: HTMLElement;
  private midBar: HTMLElement;
  private trebleBar: HTMLElement;
  private visible = false;

  constructor(container: HTMLElement) {
    this.element = document.createElement('div');
    this.element.className = 'stats-overlay';
    this.element.innerHTML = `
      <div class="fps">-- FPS</div>
      <div class="audio-bars">
        <div class="audio-bar">
          <span class="label">Bass</span>
          <div class="bar"><div class="bar-fill" style="width: 0%"></div></div>
        </div>
        <div class="audio-bar">
          <span class="label">Mid</span>
          <div class="bar"><div class="bar-fill" style="width: 0%"></div></div>
        </div>
        <div class="audio-bar">
          <span class="label">Treble</span>
          <div class="bar"><div class="bar-fill" style="width: 0%"></div></div>
        </div>
      </div>
    `;

    container.appendChild(this.element);

    this.fpsElement = this.element.querySelector('.fps') as HTMLElement;
    const bars = this.element.querySelectorAll('.bar-fill');
    this.bassBar = bars[0] as HTMLElement;
    this.midBar = bars[1] as HTMLElement;
    this.trebleBar = bars[2] as HTMLElement;
  }

  update(fps: number, audioData: AudioData): void {
    if (!this.visible) return;

    this.fpsElement.textContent = `${fps} FPS`;
    this.bassBar.style.width = `${audioData.bass * 100}%`;
    this.midBar.style.width = `${audioData.mid * 100}%`;
    this.trebleBar.style.width = `${audioData.treble * 100}%`;
  }

  show(): void {
    this.visible = true;
    this.element.classList.add('visible');
  }

  hide(): void {
    this.visible = false;
    this.element.classList.remove('visible');
  }

  toggle(): void {
    if (this.visible) {
      this.hide();
    } else {
      this.show();
    }
  }

  isVisible(): boolean {
    return this.visible;
  }

  dispose(): void {
    this.element.remove();
  }
}
