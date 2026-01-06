import { DEFAULT_SETTINGS, STORAGE_KEY, type UserSettings } from '../types';

type SettingsListener = (settings: UserSettings) => void;

export class SettingsService {
  private settings: UserSettings;
  private listeners: Set<SettingsListener> = new Set();

  constructor() {
    this.settings = this.loadFromStorage();
  }

  private loadFromStorage(): UserSettings {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<UserSettings>;
        // Merge with defaults to handle missing properties
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    } catch {
      // Ignore parse errors, use defaults
    }
    return { ...DEFAULT_SETTINGS };
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // Ignore storage errors (e.g., quota exceeded)
    }
  }

  getSettings(): UserSettings {
    return { ...this.settings };
  }

  updateSettings(partial: Partial<UserSettings>): void {
    this.settings = { ...this.settings, ...partial };
    this.saveToStorage();
    this.notify();
  }

  subscribe(callback: SettingsListener): () => void {
    this.listeners.add(callback);
    // Immediately call with current settings
    callback(this.getSettings());
    return () => this.listeners.delete(callback);
  }

  reset(): void {
    this.settings = { ...DEFAULT_SETTINGS };
    this.saveToStorage();
    this.notify();
  }

  private notify(): void {
    const settings = this.getSettings();
    this.listeners.forEach((cb) => cb(settings));
  }
}
