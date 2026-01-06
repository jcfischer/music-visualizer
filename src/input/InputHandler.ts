import type { UIInput, VisualizerInput } from '../types';

type InputCallback = (input: VisualizerInput) => void;
type UIInputCallback = (input: UIInput) => void;

export class InputHandler {
  private callback: InputCallback;
  private uiCallback: UIInputCallback | null = null;
  private debounceTime = 300; // ms
  private lastInputTime = 0;
  private touchStartX = 0;
  private touchStartY = 0;
  private readonly swipeThreshold = 50;

  constructor(callback: InputCallback) {
    this.callback = callback;
    this.setupKeyboardListeners();
    this.setupTouchListeners();
  }

  setUICallback(callback: UIInputCallback): void {
    this.uiCallback = callback;
  }

  private setupKeyboardListeners(): void {
    document.addEventListener('keydown', this.handleKeyDown);
  }

  private setupTouchListeners(): void {
    document.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    document.addEventListener('touchend', this.handleTouchEnd, { passive: true });
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    // Ignore if typing in an input field
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
      return;
    }

    // UI shortcuts don't need debouncing
    switch (e.key.toLowerCase()) {
      case 'f':
        e.preventDefault();
        this.emitUI({ type: 'toggleFullscreen' });
        return;
      case 's':
        e.preventDefault();
        this.emitUI({ type: 'togglePanel' });
        return;
      case 'h':
        e.preventDefault();
        this.emitUI({ type: 'hideUI' });
        return;
    }

    if (!this.canProcess()) return;

    switch (e.key) {
      case 'ArrowRight':
        this.emit({ type: 'next' });
        break;
      case 'ArrowLeft':
        this.emit({ type: 'previous' });
        break;
      case ' ':
        e.preventDefault(); // Prevent page scroll
        this.emit({ type: 'toggleAutoCycle' });
        break;
      case '1':
      case '2':
      case '3':
      case '4':
      case '5':
        this.emit({ type: 'select', index: parseInt(e.key, 10) - 1 });
        break;
    }
  };

  private handleTouchStart = (e: TouchEvent): void => {
    const touch = e.touches[0];
    if (e.touches.length === 1 && touch) {
      this.touchStartX = touch.clientX;
      this.touchStartY = touch.clientY;
    }
  };

  private handleTouchEnd = (e: TouchEvent): void => {
    const touch = e.changedTouches[0];
    if (e.changedTouches.length !== 1 || !touch) return;
    if (!this.canProcess()) return;

    const touchEndX = touch.clientX;
    const touchEndY = touch.clientY;

    const deltaX = touchEndX - this.touchStartX;
    const deltaY = touchEndY - this.touchStartY;

    // Only consider horizontal swipes (more horizontal than vertical)
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > this.swipeThreshold) {
      if (deltaX > 0) {
        this.emit({ type: 'previous' });
      } else {
        this.emit({ type: 'next' });
      }
    }
  };

  private canProcess(): boolean {
    const now = performance.now();
    if (now - this.lastInputTime < this.debounceTime) {
      return false;
    }
    this.lastInputTime = now;
    return true;
  }

  private emit(input: VisualizerInput): void {
    this.callback(input);
  }

  private emitUI(input: UIInput): void {
    this.uiCallback?.(input);
  }

  dispose(): void {
    document.removeEventListener('keydown', this.handleKeyDown);
    document.removeEventListener('touchstart', this.handleTouchStart);
    document.removeEventListener('touchend', this.handleTouchEnd);
  }
}
