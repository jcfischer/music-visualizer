import type { AudioData } from '../types';
import { EMPTY_AUDIO_DATA } from '../types';
import { Analyzer } from './Analyzer';

export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private analyzer: Analyzer | null = null;
  private stream: MediaStream | null = null;
  private source: MediaStreamAudioSourceNode | null = null;

  async requestMicrophoneAccess(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Web Audio API not supported in this browser');
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      this.audioContext = new AudioContext();
      this.analyzer = new Analyzer(this.audioContext, 256);
      this.source = this.audioContext.createMediaStreamSource(this.stream);
      this.source.connect(this.analyzer.getNode());
    } catch (err) {
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          throw new Error('Microphone permission denied');
        }
        if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          throw new Error('No microphone found');
        }
      }
      throw new Error('Failed to access microphone');
    }
  }

  getAudioData(): AudioData {
    if (!this.analyzer) {
      return EMPTY_AUDIO_DATA;
    }
    return this.analyzer.analyze();
  }

  getAnalyzer(): Analyzer | null {
    return this.analyzer;
  }

  setSensitivity(value: number): void {
    this.analyzer?.setSensitivity(value);
  }

  isActive(): boolean {
    return this.audioContext !== null && this.audioContext.state === 'running';
  }

  dispose(): void {
    if (this.source) {
      this.source.disconnect();
      this.source = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.analyzer = null;
  }
}
