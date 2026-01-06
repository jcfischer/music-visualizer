import type { AudioData } from '../types';

const BEAT_THRESHOLD = 1.2;
const BEAT_DECAY = 0.95;
const BEAT_MIN_INTERVAL = 100;

export class Analyzer {
  private analyser: AnalyserNode;
  private frequencyData: Float32Array<ArrayBuffer>;
  private timeDomainData: Float32Array<ArrayBuffer>;

  private lastBeatTime = 0;
  private beatAverage = 0;
  private sensitivity = 1.0;

  constructor(audioContext: AudioContext, fftSize = 256) {
    this.analyser = audioContext.createAnalyser();
    this.analyser.fftSize = fftSize;
    this.analyser.smoothingTimeConstant = 0.8;

    const binCount = this.analyser.frequencyBinCount;
    this.frequencyData = new Float32Array(binCount);
    this.timeDomainData = new Float32Array(binCount);
  }

  getNode(): AnalyserNode {
    return this.analyser;
  }

  setSensitivity(value: number): void {
    // Clamp between 0.5 and 2.0
    this.sensitivity = Math.max(0.5, Math.min(2.0, value));
  }

  getSensitivity(): number {
    return this.sensitivity;
  }

  analyze(): AudioData {
    this.analyser.getFloatFrequencyData(this.frequencyData);
    this.analyser.getFloatTimeDomainData(this.timeDomainData);

    const normalizedFreq = this.normalizeFrequencyData();
    const bands = this.getFrequencyBands(normalizedFreq);
    const volume = this.calculateRMS();

    // Apply sensitivity multiplier to frequency bands
    const bass = Math.min(1, bands.bass * this.sensitivity);
    const mid = Math.min(1, bands.mid * this.sensitivity);
    const treble = Math.min(1, bands.treble * this.sensitivity);

    const isBeat = this.detectBeat(bass);

    return {
      frequencyBins: normalizedFreq,
      timeDomainData: this.timeDomainData,
      volume: Math.min(1, volume * this.sensitivity),
      bass,
      mid,
      treble,
      isBeat,
    };
  }

  private normalizeFrequencyData(): Float32Array {
    const normalized = new Float32Array(this.frequencyData.length);
    for (let i = 0; i < this.frequencyData.length; i++) {
      const db = this.frequencyData[i] ?? -100;
      normalized[i] = Math.max(0, Math.min(1, (db + 100) / 100));
    }
    return normalized;
  }

  private getFrequencyBands(normalized: Float32Array): { bass: number; mid: number; treble: number } {
    const binCount = normalized.length;
    const bassEnd = Math.floor(binCount * 0.1);
    const midEnd = Math.floor(binCount * 0.5);

    let bass = 0, mid = 0, treble = 0;
    let bassCount = 0, midCount = 0, trebleCount = 0;

    for (let i = 0; i < binCount; i++) {
      const val = normalized[i] ?? 0;
      if (i < bassEnd) {
        bass += val;
        bassCount++;
      } else if (i < midEnd) {
        mid += val;
        midCount++;
      } else {
        treble += val;
        trebleCount++;
      }
    }

    return {
      bass: bassCount > 0 ? bass / bassCount : 0,
      mid: midCount > 0 ? mid / midCount : 0,
      treble: trebleCount > 0 ? treble / trebleCount : 0,
    };
  }

  private calculateRMS(): number {
    let sum = 0;
    for (let i = 0; i < this.timeDomainData.length; i++) {
      const val = this.timeDomainData[i] ?? 0;
      sum += val * val;
    }
    return Math.sqrt(sum / this.timeDomainData.length);
  }

  private detectBeat(bass: number): boolean {
    const now = performance.now();
    this.beatAverage = this.beatAverage * BEAT_DECAY + bass * (1 - BEAT_DECAY);

    if (bass > this.beatAverage * BEAT_THRESHOLD && now - this.lastBeatTime > BEAT_MIN_INTERVAL) {
      this.lastBeatTime = now;
      return true;
    }
    return false;
  }
}
