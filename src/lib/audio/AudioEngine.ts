/**
 * AudioEngine - Singleton class for managing Web Audio API context
 * Handles audio context creation, suspension, and device management
 */

export class AudioEngine {
  private static instance: AudioEngine;
  private audioContext: AudioContext | null = null;
  private isInitialized = false;
  private isSuspended = false;

  private constructor() {}

  public static getInstance(): AudioEngine {
    if (!AudioEngine.instance) {
      AudioEngine.instance = new AudioEngine();
    }
    return AudioEngine.instance;
  }

  /**
   * Initialize the audio context
   * Must be called after user interaction due to browser autoplay policies
   */
  public async initialize(): Promise<AudioContext> {
    if (this.isInitialized && this.audioContext) {
      return this.audioContext;
    }

    try {
      // Create audio context with optimal settings
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 44100,
        latencyHint: 'interactive',
      });

      this.isInitialized = true;
      this.isSuspended = false;

      // Handle context suspension (e.g., when tab becomes inactive)
      this.audioContext.addEventListener('statechange', () => {
        this.isSuspended = this.audioContext?.state === 'suspended';
      });

      return this.audioContext;
    } catch (error) {
      throw new Error(`Failed to initialize audio context: ${error}`);
    }
  }

  /**
   * Resume suspended audio context
   */
  public async resume(): Promise<void> {
    if (!this.audioContext) {
      await this.initialize();
      return;
    }

    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
      this.isSuspended = false;
    }
  }

  /**
   * Suspend audio context to save resources
   */
  public async suspend(): Promise<void> {
    if (this.audioContext && this.audioContext.state === 'running') {
      await this.audioContext.suspend();
      this.isSuspended = true;
    }
  }

  /**
   * Get the current audio context
   */
  public getContext(): AudioContext | null {
    return this.audioContext;
  }

  /**
   * Check if audio context is ready
   */
  public isReady(): boolean {
    return this.isInitialized && this.audioContext !== null && !this.isSuspended;
  }

  /**
   * Get current sample rate
   */
  public getSampleRate(): number {
    return this.audioContext?.sampleRate || 44100;
  }

  /**
   * Get current time (for precise scheduling)
   */
  public getCurrentTime(): number {
    return this.audioContext?.currentTime || 0;
  }

  /**
   * Create an analyser node
   */
  public createAnalyser(fftSize: number = 2048): AnalyserNode | null {
    if (!this.audioContext) return null;

    const analyser = this.audioContext.createAnalyser();
    analyser.fftSize = fftSize;
    analyser.smoothingTimeConstant = 0.8;
    return analyser;
  }

  /**
   * Create a gain node
   */
  public createGain(initialGain: number = 1): GainNode | null {
    if (!this.audioContext) return null;

    const gainNode = this.audioContext.createGain();
    gainNode.gain.value = initialGain;
    return gainNode;
  }

  /**
   * Create an oscillator
   */
  public createOscillator(type: OscillatorType = 'sine'): OscillatorNode | null {
    if (!this.audioContext) return null;

    const oscillator = this.audioContext.createOscillator();
    oscillator.type = type;
    return oscillator;
  }

  /**
   * Create a biquad filter
   */
  public createBiquadFilter(type: BiquadFilterType = 'lowpass'): BiquadFilterNode | null {
    if (!this.audioContext) return null;

    const filter = this.audioContext.createBiquadFilter();
    filter.type = type;
    return filter;
  }

  /**
   * Create a media stream source
   */
  public createMediaStreamSource(stream: MediaStream): MediaStreamAudioSourceNode | null {
    if (!this.audioContext) return null;

    try {
      return this.audioContext.createMediaStreamSource(stream);
    } catch (error) {
      console.error('Failed to create media stream source:', error);
      return null;
    }
  }

  /**
   * Create a media element source
   */
  public createMediaElementSource(element: HTMLMediaElement): MediaElementAudioSourceNode | null {
    if (!this.audioContext) return null;

    try {
      return this.audioContext.createMediaElementSource(element);
    } catch (error) {
      console.error('Failed to create media element source:', error);
      return null;
    }
  }

  /**
   * Create a buffer source
   */
  public createBufferSource(): AudioBufferSourceNode | null {
    if (!this.audioContext) return null;

    return this.audioContext.createBufferSource();
  }

  /**
   * Create a dynamics compressor
   */
  public createDynamicsCompressor(): DynamicsCompressorNode | null {
    if (!this.audioContext) return null;

    const compressor = this.audioContext.createDynamicsCompressor();
    // Set reasonable default values
    compressor.threshold.value = -24;
    compressor.knee.value = 30;
    compressor.ratio.value = 12;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.25;
    return compressor;
  }

  /**
   * Create a delay node
   */
  public createDelay(maxDelayTime: number = 1): DelayNode | null {
    if (!this.audioContext) return null;

    return this.audioContext.createDelay(maxDelayTime);
  }

  /**
   * Create a convolver node for reverb
   */
  public createConvolver(): ConvolverNode | null {
    if (!this.audioContext) return null;

    return this.audioContext.createConvolver();
  }

  /**
   * Create a stereo panner
   */
  public createStereoPanner(): StereoPannerNode | null {
    if (!this.audioContext) return null;

    return this.audioContext.createStereoPanner();
  }

  /**
   * Create a 3D panner
   */
  public createPanner(): PannerNode | null {
    if (!this.audioContext) return null;

    return this.audioContext.createPanner();
  }

  /**
   * Create a channel splitter
   */
  public createChannelSplitter(numberOfOutputs: number = 6): ChannelSplitterNode | null {
    if (!this.audioContext) return null;

    return this.audioContext.createChannelSplitter(numberOfOutputs);
  }

  /**
   * Create a channel merger
   */
  public createChannelMerger(numberOfInputs: number = 6): ChannelMergerNode | null {
    if (!this.audioContext) return null;

    return this.audioContext.createChannelMerger(numberOfInputs);
  }

  /**
   * Create a wave shaper for distortion
   */
  public createWaveShaper(): WaveShaperNode | null {
    if (!this.audioContext) return null;

    return this.audioContext.createWaveShaper();
  }

  /**
   * Create a script processor (fallback for older browsers)
   */
  public createScriptProcessor(
    bufferSize: number = 4096,
    numberOfInputChannels: number = 2,
    numberOfOutputChannels: number = 2
  ): ScriptProcessorNode | null {
    if (!this.audioContext) return null;

    try {
      return this.audioContext.createScriptProcessor(
        bufferSize,
        numberOfInputChannels,
        numberOfOutputChannels
      );
    } catch (error) {
      console.warn('ScriptProcessorNode not supported, use AudioWorklet instead');
      return null;
    }
  }

  /**
   * Clean up and close the audio context
   */
  public async close(): Promise<void> {
    if (this.audioContext) {
      await this.audioContext.close();
      this.audioContext = null;
      this.isInitialized = false;
      this.isSuspended = false;
    }
  }

  /**
   * Get audio context state
   */
  public getState(): AudioContextState | 'closed' {
    if (!this.audioContext) return 'closed';
    return this.audioContext.state;
  }

  /**
   * Check if Web Audio API is supported
   */
  public static isSupported(): boolean {
    return !!(window.AudioContext || (window as any).webkitAudioContext);
  }
}
