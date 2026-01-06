import { AudioEngine } from './audio/AudioEngine';
import { Renderer } from './renderer/Renderer';
import { Overlay } from './ui/Overlay';
import { appState } from './state/AppState';
import { InputHandler } from './input/InputHandler';
import { createAllVisualizers } from './visualizers';
import { EMPTY_AUDIO_DATA, type UIInput } from './types';
import { SettingsService } from './state/SettingsService';
import { SettingsPanel } from './ui/SettingsPanel';
import { StatsOverlay } from './ui/StatsOverlay';
import { toggleFullscreen } from './ui/fullscreen';
import { injectStyles } from './ui/styles';
import { getTheme } from './themes';

class App {
  private audioEngine: AudioEngine | null = null;
  private renderer: Renderer | null = null;
  private overlay: Overlay | null = null;
  private inputHandler: InputHandler | null = null;
  private settingsService: SettingsService | null = null;
  private settingsPanel: SettingsPanel | null = null;
  private statsOverlay: StatsOverlay | null = null;
  private animationId: number | null = null;
  private lastFrameTime = 0;
  private frameCount = 0;
  private fpsUpdateTime = 0;
  private uiHidden = false;

  async init(): Promise<void> {
    const canvas = document.getElementById('canvas') as HTMLCanvasElement | null;
    const overlayEl = document.getElementById('overlay') as HTMLElement | null;

    if (!canvas || !overlayEl) {
      throw new Error('Required DOM elements not found');
    }

    // Inject UI styles
    injectStyles();

    this.overlay = new Overlay(overlayEl);
    appState.subscribe((state) => this.overlay?.update(state));

    try {
      this.renderer = new Renderer(canvas);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to initialize renderer';
      appState.setError(message);
      return;
    }

    // Register all visualizers
    const visualizerManager = this.renderer.getVisualizerManager();
    const visualizers = createAllVisualizers();
    visualizerManager.registerAll(visualizers);

    // Initialize settings service
    this.settingsService = new SettingsService();

    // Set up input handler
    this.inputHandler = new InputHandler((input) => {
      visualizerManager.handleInput(input);
    });

    // Set up UI input handler
    this.inputHandler.setUICallback((input: UIInput) => this.handleUIInput(input));

    // Subscribe to visualizer state changes for overlay updates
    this.renderer.subscribeToVisualizerState((state) => {
      this.overlay?.updateVisualizerState(state);
      this.settingsPanel?.updateCurrentVisualizer(state.currentIndex);
    });

    this.audioEngine = new AudioEngine();

    this.overlay.setOnStart(() => this.start());

    appState.setStatus('ready');
  }

  private async start(): Promise<void> {
    if (!this.audioEngine || !this.renderer || !this.settingsService) return;

    try {
      await this.audioEngine.requestMicrophoneAccess();
      appState.setMicrophonePermission('granted');
      appState.setStatus('running');

      // Start the first visualizer
      const visualizerManager = this.renderer.getVisualizerManager();
      await visualizerManager.start();

      // Initialize UI components after starting
      this.initializeUIComponents();

      // Apply initial settings
      this.applySettings(this.settingsService.getSettings());

      // Subscribe to settings changes
      this.settingsService.subscribe((settings) => this.applySettings(settings));

      this.startRenderLoop();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to access microphone';
      if (message.includes('denied')) {
        appState.setMicrophonePermission('denied');
      }
      appState.setError(message);
    }
  }

  private initializeUIComponents(): void {
    if (!this.settingsService || !this.renderer) return;

    const visualizerManager = this.renderer.getVisualizerManager();
    const state = visualizerManager.getState();

    // Create stats overlay
    this.statsOverlay = new StatsOverlay(document.body);

    // Create settings panel
    this.settingsPanel = new SettingsPanel(document.body, {
      settingsService: this.settingsService,
      onVisualizerSelect: (index) => {
        visualizerManager.switchTo(index);
      },
      onFullscreen: () => {
        toggleFullscreen();
      },
      onHideUI: () => {
        this.hideUI();
      },
      onStatsToggle: (visible) => {
        if (visible) {
          this.statsOverlay?.show();
        } else {
          this.statsOverlay?.hide();
        }
      },
    });

    // Set initial visualizer list
    this.settingsPanel.setVisualizers(state.availableVisualizers, state.currentIndex);

    // Show stats if setting is enabled
    if (this.settingsService.getSettings().showStats) {
      this.statsOverlay.show();
    }
  }

  private applySettings(settings: import('./types').UserSettings): void {
    if (!this.renderer || !this.audioEngine) return;

    const visualizerManager = this.renderer.getVisualizerManager();

    // Apply auto-cycle settings
    visualizerManager.setAutoCycle(settings.autoCycle);
    visualizerManager.setCycleInterval(settings.cycleInterval);

    // Apply sensitivity to analyzer
    const analyzer = this.audioEngine.getAnalyzer();
    analyzer?.setSensitivity(settings.sensitivity);

    // Apply theme to all visualizers
    const theme = getTheme(settings.theme);
    visualizerManager.applyThemeToAll(theme);
  }

  private handleUIInput(input: UIInput): void {
    switch (input.type) {
      case 'toggleFullscreen':
        toggleFullscreen();
        break;
      case 'togglePanel':
        this.settingsPanel?.toggle();
        break;
      case 'toggleStats':
        this.statsOverlay?.toggle();
        if (this.settingsService) {
          this.settingsService.updateSettings({ showStats: this.statsOverlay?.isVisible() ?? false });
        }
        break;
      case 'hideUI':
        if (this.uiHidden) {
          this.showUI();
        } else {
          this.hideUI();
        }
        break;
    }
  }

  private hideUI(): void {
    this.uiHidden = true;
    this.settingsPanel?.hide();
    this.settingsPanel?.hideToggleButton();
    this.statsOverlay?.hide();
  }

  private showUI(): void {
    this.uiHidden = false;
    this.settingsPanel?.showToggleButton();
    if (this.settingsService?.getSettings().showStats) {
      this.statsOverlay?.show();
    }
  }

  private startRenderLoop(): void {
    const loop = (time: number): void => {
      this.animationId = requestAnimationFrame(loop);

      this.updateFPS(time);

      const audioData = this.audioEngine?.getAudioData() ?? EMPTY_AUDIO_DATA;
      this.renderer?.render(audioData, time);

      // Update stats overlay
      this.statsOverlay?.update(appState.getState().fps, audioData);
    };

    this.lastFrameTime = performance.now();
    this.fpsUpdateTime = this.lastFrameTime;
    this.animationId = requestAnimationFrame(loop);
  }

  private updateFPS(time: number): void {
    this.frameCount++;
    const elapsed = time - this.fpsUpdateTime;

    if (elapsed >= 1000) {
      const fps = Math.round((this.frameCount * 1000) / elapsed);
      appState.setFps(fps);
      this.frameCount = 0;
      this.fpsUpdateTime = time;
    }
  }

  dispose(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    this.inputHandler?.dispose();
    this.audioEngine?.dispose();
    this.renderer?.dispose();
    this.settingsPanel?.dispose();
    this.statsOverlay?.dispose();
  }
}

const app = new App();
app.init().catch((err) => {
  console.error('Failed to initialize app:', err);
  appState.setError('Failed to initialize application');
});

