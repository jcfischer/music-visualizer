import type { AppState, AppStatus, MicrophonePermission } from '../types';

type StateListener = (state: AppState) => void;

class AppStateManager {
  private state: AppState = {
    status: 'loading',
    error: null,
    microphonePermission: 'pending',
    fps: 0,
  };

  private listeners: Set<StateListener> = new Set();

  getState(): AppState {
    return { ...this.state };
  }

  setStatus(status: AppStatus): void {
    this.state.status = status;
    this.notify();
  }

  setError(error: string | null): void {
    this.state.error = error;
    if (error) {
      this.state.status = 'error';
    }
    this.notify();
  }

  setMicrophonePermission(permission: MicrophonePermission): void {
    this.state.microphonePermission = permission;
    this.notify();
  }

  setFps(fps: number): void {
    this.state.fps = fps;
  }

  subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    const stateCopy = this.getState();
    this.listeners.forEach((listener) => listener(stateCopy));
  }
}

export const appState = new AppStateManager();
