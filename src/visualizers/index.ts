export { BaseVisualizer } from './BaseVisualizer';
export { VisualizerManager } from './VisualizerManager';
export type { VisualizerManagerState } from './VisualizerManager';

// Visualizers
export { Nebula } from './Nebula';
export { WaveformCanyon } from './WaveformCanyon';
export { GeometricPulse } from './GeometricPulse';
export { Aurora } from './Aurora';
export { DigitalRain } from './DigitalRain';

// Convenience function to create all visualizers
import { Nebula } from './Nebula';
import { WaveformCanyon } from './WaveformCanyon';
import { GeometricPulse } from './GeometricPulse';
import { Aurora } from './Aurora';
import { DigitalRain } from './DigitalRain';
import type { Visualizer } from '../types';

export function createAllVisualizers(): Visualizer[] {
  return [
    new Nebula(),
    new WaveformCanyon(),
    new GeometricPulse(),
    new Aurora(),
    new DigitalRain(),
  ];
}
