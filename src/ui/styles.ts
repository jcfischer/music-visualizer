// UI Styles for Settings Panel, Stats Overlay, and animations
// Injected dynamically to avoid additional CSS file

export const UI_STYLES = `
/* Settings Panel */
.settings-panel {
  position: fixed;
  right: -320px;
  top: 50%;
  transform: translateY(-50%);
  width: 300px;
  max-height: 80vh;
  background: rgba(10, 10, 20, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 12px 0 0 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-right: none;
  color: #fff;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 14px;
  z-index: 100;
  transition: right 0.3s ease;
  overflow-y: auto;
  padding: 20px;
}

.settings-panel.open {
  right: 0;
}

.settings-panel h3 {
  font-size: 16px;
  font-weight: 500;
  margin: 0 0 16px 0;
  color: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  gap: 8px;
}

.settings-panel h3::before {
  content: '⚙';
}

.settings-section {
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.settings-section:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.settings-section label {
  display: block;
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

/* Slider */
.settings-slider {
  display: flex;
  align-items: center;
  gap: 12px;
}

.settings-slider input[type="range"] {
  flex: 1;
  -webkit-appearance: none;
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  outline: none;
}

.settings-slider input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  background: #8b5cf6;
  border-radius: 50%;
  cursor: pointer;
  transition: transform 0.15s ease;
}

.settings-slider input[type="range"]::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.settings-slider .value {
  min-width: 40px;
  text-align: right;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 500;
}

/* Toggle */
.settings-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
}

.settings-toggle span {
  color: rgba(255, 255, 255, 0.9);
}

.toggle-switch {
  position: relative;
  width: 44px;
  height: 24px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.toggle-switch.active {
  background: #8b5cf6;
}

.toggle-switch::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.2s ease;
}

.toggle-switch.active::after {
  transform: translateX(20px);
}

/* Select/Dropdown */
.settings-select {
  width: 100%;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  outline: none;
  transition: border-color 0.2s ease;
}

.settings-select:hover,
.settings-select:focus {
  border-color: rgba(255, 255, 255, 0.4);
}

.settings-select option {
  background: #1a1a2e;
  color: #fff;
}

/* Visualizer List */
.visualizer-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.visualizer-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.visualizer-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.visualizer-item.active {
  background: rgba(139, 92, 246, 0.3);
}

.visualizer-item .check {
  color: #8b5cf6;
  opacity: 0;
}

.visualizer-item.active .check {
  opacity: 1;
}

/* Action Buttons */
.settings-actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.settings-btn {
  flex: 1;
  padding: 10px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.15s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.settings-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.settings-btn:active {
  transform: scale(0.98);
}

/* Panel Toggle Button */
.panel-toggle {
  position: fixed;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  background: rgba(10, 10, 20, 0.7);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  z-index: 99;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.panel-toggle:hover {
  background: rgba(30, 30, 50, 0.8);
  border-color: rgba(255, 255, 255, 0.3);
}

.panel-toggle.hidden {
  opacity: 0;
  pointer-events: none;
}

/* Stats Overlay */
.stats-overlay {
  position: fixed;
  top: 20px;
  right: 20px;
  background: rgba(10, 10, 20, 0.7);
  backdrop-filter: blur(8px);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 12px 16px;
  color: #fff;
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 12px;
  z-index: 90;
  min-width: 120px;
  opacity: 0;
  transform: translateY(-10px);
  transition: all 0.3s ease;
  pointer-events: none;
}

.stats-overlay.visible {
  opacity: 1;
  transform: translateY(0);
}

.stats-overlay .fps {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  color: rgba(255, 255, 255, 0.9);
}

.stats-overlay .audio-bars {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stats-overlay .audio-bar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stats-overlay .audio-bar .label {
  width: 40px;
  color: rgba(255, 255, 255, 0.6);
  text-transform: uppercase;
  font-size: 10px;
}

.stats-overlay .audio-bar .bar {
  flex: 1;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  overflow: hidden;
}

.stats-overlay .audio-bar .bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #8b5cf6, #06b6d4);
  border-radius: 2px;
  transition: width 0.05s ease;
}

/* Keyboard Shortcuts Help */
.shortcuts-help {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(10, 10, 20, 0.8);
  backdrop-filter: blur(8px);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 12px 20px;
  color: rgba(255, 255, 255, 0.7);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 12px;
  z-index: 80;
  display: flex;
  gap: 16px;
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.shortcuts-help.visible {
  opacity: 1;
}

.shortcuts-help kbd {
  display: inline-block;
  padding: 2px 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  font-family: inherit;
  margin-right: 4px;
}

/* Mobile Touch Zone */
.touch-zone {
  position: fixed;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 30px;
  height: 120px;
  z-index: 98;
  cursor: pointer;
}

@media (min-width: 769px) {
  .touch-zone {
    display: none;
  }
}

/* Mobile Adjustments */
@media (max-width: 768px) {
  .settings-panel {
    width: 280px;
    max-height: 70vh;
    top: auto;
    bottom: 0;
    right: 0;
    transform: translateY(100%);
    border-radius: 12px 12px 0 0;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-bottom: none;
  }

  .settings-panel.open {
    transform: translateY(0);
  }

  .panel-toggle {
    right: 50%;
    top: auto;
    bottom: 20px;
    transform: translateX(50%);
  }

  .stats-overlay {
    top: 10px;
    right: 10px;
    padding: 8px 12px;
  }
}
`;

export function injectStyles(): void {
  if (document.getElementById('visualizer-ui-styles')) return;

  const style = document.createElement('style');
  style.id = 'visualizer-ui-styles';
  style.textContent = UI_STYLES;
  document.head.appendChild(style);
}
