import type { AppState } from '../types';
import type { VisualizerManagerState } from '../visualizers';

type StartCallback = () => void;

export class Overlay {
  private element: HTMLElement;
  private onStart: StartCallback | null = null;
  private labelElement: HTMLElement | null = null;
  private labelTimeout: ReturnType<typeof setTimeout> | null = null;
  private hasShownHint = false;

  constructor(container: HTMLElement) {
    this.element = container;
    this.showLoading();
    this.createLabelElement();
  }

  private createLabelElement(): void {
    this.labelElement = document.createElement('div');
    this.labelElement.className = 'visualizer-label';
    document.body.appendChild(this.labelElement);
  }

  setOnStart(callback: StartCallback): void {
    this.onStart = callback;
  }

  update(state: AppState): void {
    switch (state.status) {
      case 'loading':
        this.showLoading();
        break;
      case 'ready':
        this.showStartButton();
        break;
      case 'running':
        this.hide();
        break;
      case 'error':
        this.showError(state.error ?? 'An unknown error occurred');
        break;
    }
  }

  private showLoading(): void {
    this.element.className = 'active';
    this.element.innerHTML = `
      <div class="content">
        <div class="loading-spinner"></div>
        <p>Initializing...</p>
      </div>
    `;
  }

  private showStartButton(): void {
    this.element.className = 'active';
    this.element.innerHTML = `
      <div class="content">
        <h1>Music Visualizer</h1>
        <p>Click to start and allow microphone access to visualize audio in real-time.</p>
        <button id="start-btn">Start</button>
      </div>
    `;

    const btn = this.element.querySelector('#start-btn');
    btn?.addEventListener('click', () => {
      this.onStart?.();
    });
  }

  showError(message: string, canRetry = true): void {
    this.element.className = 'active error';
    this.element.innerHTML = `
      <div class="content">
        <h1>Error</h1>
        <p>${this.escapeHtml(message)}</p>
        ${canRetry ? '<button id="retry-btn">Retry</button>' : ''}
      </div>
    `;

    const btn = this.element.querySelector('#retry-btn');
    btn?.addEventListener('click', () => {
      this.showStartButton();
    });
  }

  private hide(): void {
    this.element.className = '';
    this.element.innerHTML = '';

    // Show control hint on first hide (when visualization starts)
    if (!this.hasShownHint) {
      this.hasShownHint = true;
      this.showControlHint();
    }
  }

  private showControlHint(): void {
    const hint = document.createElement('div');
    hint.className = 'control-hint';
    hint.innerHTML = '← → Switch • Space Auto-cycle';
    document.body.appendChild(hint);

    // Fade out after 4 seconds
    setTimeout(() => {
      hint.classList.add('fade-out');
      setTimeout(() => hint.remove(), 1000);
    }, 4000);
  }

  updateVisualizerState(state: VisualizerManagerState): void {
    if (!this.labelElement) return;

    // Clear existing timeout
    if (this.labelTimeout) {
      clearTimeout(this.labelTimeout);
    }

    // Show label with visualizer name
    const autoCycleIndicator = state.autoCycle ? ' [Auto]' : '';
    this.labelElement.textContent = state.currentName + autoCycleIndicator;
    this.labelElement.classList.add('visible');

    // Hide after 2 seconds
    this.labelTimeout = setTimeout(() => {
      this.labelElement?.classList.remove('visible');
    }, 2000);
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
