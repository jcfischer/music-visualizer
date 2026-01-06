import type { ThemeId, VisualizerMetadata } from '../types';
import { SettingsService } from '../state/SettingsService';
import { getAllThemes } from '../themes';

type VisualizerSelectCallback = (index: number) => void;
type FullscreenCallback = () => void;
type HideUICallback = () => void;
type StatsToggleCallback = (visible: boolean) => void;

interface SettingsPanelOptions {
  settingsService: SettingsService;
  onVisualizerSelect: VisualizerSelectCallback;
  onFullscreen: FullscreenCallback;
  onHideUI: HideUICallback;
  onStatsToggle: StatsToggleCallback;
}

const CYCLE_INTERVALS = [
  { label: '15s', value: 15000 },
  { label: '30s', value: 30000 },
  { label: '60s', value: 60000 },
  { label: '2min', value: 120000 },
];

export class SettingsPanel {
  private element: HTMLElement;
  private toggleBtn: HTMLElement;
  private touchZone: HTMLElement;
  private settingsService: SettingsService;
  private onVisualizerSelect: VisualizerSelectCallback;
  private onFullscreen: FullscreenCallback;
  private onHideUI: HideUICallback;
  private onStatsToggle: StatsToggleCallback;
  private isOpen = false;
  private autoHideTimeout: ReturnType<typeof setTimeout> | null = null;
  private visualizers: VisualizerMetadata[] = [];
  private currentVisualizerIndex = 0;

  constructor(container: HTMLElement, options: SettingsPanelOptions) {
    this.settingsService = options.settingsService;
    this.onVisualizerSelect = options.onVisualizerSelect;
    this.onFullscreen = options.onFullscreen;
    this.onHideUI = options.onHideUI;
    this.onStatsToggle = options.onStatsToggle;

    // Create toggle button
    this.toggleBtn = document.createElement('button');
    this.toggleBtn.className = 'panel-toggle';
    this.toggleBtn.innerHTML = '⚙';
    this.toggleBtn.title = 'Settings (S)';
    this.toggleBtn.addEventListener('click', () => this.toggle());
    container.appendChild(this.toggleBtn);

    // Create touch zone for mobile
    this.touchZone = document.createElement('div');
    this.touchZone.className = 'touch-zone';
    this.touchZone.addEventListener('click', () => this.show());
    container.appendChild(this.touchZone);

    // Create panel
    this.element = document.createElement('div');
    this.element.className = 'settings-panel';
    container.appendChild(this.element);

    // Initial render
    this.render();

    // Subscribe to settings changes
    this.settingsService.subscribe(() => this.render());

    // Auto-show panel when mouse moves to right edge
    document.addEventListener('mousemove', this.handleMouseMove);
  }

  private handleMouseMove = (e: MouseEvent): void => {
    if (e.clientX > window.innerWidth - 50 && !this.isOpen) {
      this.show();
    }
  };

  setVisualizers(visualizers: VisualizerMetadata[], currentIndex: number): void {
    this.visualizers = visualizers;
    this.currentVisualizerIndex = currentIndex;
    this.render();
  }

  updateCurrentVisualizer(index: number): void {
    this.currentVisualizerIndex = index;
    this.render();
  }

  private render(): void {
    const settings = this.settingsService.getSettings();
    const themes = getAllThemes();

    this.element.innerHTML = `
      <h3>Settings</h3>

      <div class="settings-section">
        <label>Audio Sensitivity</label>
        <div class="settings-slider">
          <input type="range"
                 min="0.5"
                 max="2"
                 step="0.1"
                 value="${settings.sensitivity}"
                 id="sensitivity-slider">
          <span class="value">${settings.sensitivity.toFixed(1)}x</span>
        </div>
      </div>

      <div class="settings-section">
        <label>Color Theme</label>
        <select class="settings-select" id="theme-select">
          ${themes.map((t) => `
            <option value="${t.id}" ${t.id === settings.theme ? 'selected' : ''}>${t.name}</option>
          `).join('')}
        </select>
      </div>

      <div class="settings-section">
        <div class="settings-toggle">
          <span>Auto-Cycle</span>
          <div class="toggle-switch ${settings.autoCycle ? 'active' : ''}" id="auto-cycle-toggle"></div>
        </div>
        <select class="settings-select" id="cycle-interval" ${!settings.autoCycle ? 'disabled' : ''}>
          ${CYCLE_INTERVALS.map((i) => `
            <option value="${i.value}" ${i.value === settings.cycleInterval ? 'selected' : ''}>${i.label}</option>
          `).join('')}
        </select>
      </div>

      <div class="settings-section">
        <label>Visualizers</label>
        <div class="visualizer-list">
          ${this.visualizers.map((v, i) => `
            <div class="visualizer-item ${i === this.currentVisualizerIndex ? 'active' : ''}" data-index="${i}">
              <span>${v.name}</span>
              <span class="check">✓</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="settings-section">
        <div class="settings-toggle">
          <span>Show Stats</span>
          <div class="toggle-switch ${settings.showStats ? 'active' : ''}" id="stats-toggle"></div>
        </div>
      </div>

      <div class="settings-actions">
        <button class="settings-btn" id="fullscreen-btn" title="F">
          <span>⛶</span> Fullscreen
        </button>
        <button class="settings-btn" id="hide-ui-btn" title="H">
          <span>◐</span> Hide UI
        </button>
      </div>
    `;

    this.attachEventListeners();
  }

  private attachEventListeners(): void {
    // Sensitivity slider
    const sensitivitySlider = this.element.querySelector('#sensitivity-slider') as HTMLInputElement;
    sensitivitySlider?.addEventListener('input', (e) => {
      const value = parseFloat((e.target as HTMLInputElement).value);
      this.settingsService.updateSettings({ sensitivity: value });
      this.resetAutoHide();
    });

    // Theme select
    const themeSelect = this.element.querySelector('#theme-select') as HTMLSelectElement;
    themeSelect?.addEventListener('change', (e) => {
      const theme = (e.target as HTMLSelectElement).value as ThemeId;
      this.settingsService.updateSettings({ theme });
      this.resetAutoHide();
    });

    // Auto-cycle toggle
    const autoCycleToggle = this.element.querySelector('#auto-cycle-toggle');
    autoCycleToggle?.addEventListener('click', () => {
      const settings = this.settingsService.getSettings();
      this.settingsService.updateSettings({ autoCycle: !settings.autoCycle });
      this.resetAutoHide();
    });

    // Cycle interval select
    const cycleIntervalSelect = this.element.querySelector('#cycle-interval') as HTMLSelectElement;
    cycleIntervalSelect?.addEventListener('change', (e) => {
      const interval = parseInt((e.target as HTMLSelectElement).value, 10);
      this.settingsService.updateSettings({ cycleInterval: interval });
      this.resetAutoHide();
    });

    // Stats toggle
    const statsToggle = this.element.querySelector('#stats-toggle');
    statsToggle?.addEventListener('click', () => {
      const settings = this.settingsService.getSettings();
      const newValue = !settings.showStats;
      this.settingsService.updateSettings({ showStats: newValue });
      this.onStatsToggle(newValue);
      this.resetAutoHide();
    });

    // Visualizer items
    const visualizerItems = this.element.querySelectorAll('.visualizer-item');
    visualizerItems.forEach((item) => {
      item.addEventListener('click', () => {
        const index = parseInt(item.getAttribute('data-index') ?? '0', 10);
        this.onVisualizerSelect(index);
        this.resetAutoHide();
      });
    });

    // Fullscreen button
    const fullscreenBtn = this.element.querySelector('#fullscreen-btn');
    fullscreenBtn?.addEventListener('click', () => {
      this.onFullscreen();
      this.resetAutoHide();
    });

    // Hide UI button
    const hideUIBtn = this.element.querySelector('#hide-ui-btn');
    hideUIBtn?.addEventListener('click', () => {
      this.hide();
      this.onHideUI();
    });

    // Prevent panel from closing when interacting with it
    this.element.addEventListener('mouseenter', () => this.clearAutoHide());
    this.element.addEventListener('mouseleave', () => this.resetAutoHide());
  }

  show(): void {
    this.isOpen = true;
    this.element.classList.add('open');
    this.toggleBtn.classList.add('hidden');
    this.resetAutoHide();
  }

  hide(): void {
    this.isOpen = false;
    this.element.classList.remove('open');
    this.toggleBtn.classList.remove('hidden');
    this.clearAutoHide();
  }

  toggle(): void {
    if (this.isOpen) {
      this.hide();
    } else {
      this.show();
    }
  }

  isVisible(): boolean {
    return this.isOpen;
  }

  private resetAutoHide(): void {
    this.clearAutoHide();
    this.autoHideTimeout = setTimeout(() => {
      this.hide();
    }, 5000);
  }

  private clearAutoHide(): void {
    if (this.autoHideTimeout) {
      clearTimeout(this.autoHideTimeout);
      this.autoHideTimeout = null;
    }
  }

  hideToggleButton(): void {
    this.toggleBtn.classList.add('hidden');
    this.touchZone.style.display = 'none';
  }

  showToggleButton(): void {
    if (!this.isOpen) {
      this.toggleBtn.classList.remove('hidden');
    }
    this.touchZone.style.display = '';
  }

  dispose(): void {
    document.removeEventListener('mousemove', this.handleMouseMove);
    this.clearAutoHide();
    this.element.remove();
    this.toggleBtn.remove();
    this.touchZone.remove();
  }
}
