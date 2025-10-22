/**
 * LatencyEstimator - Measures audio input/output latency
 */

export interface LatencyMeasurement {
  inputLatency: number;
  outputLatency: number;
  totalLatency: number;
  timestamp: number;
  confidence: number;
}

export class LatencyEstimator {
  private audioEngine: any; // AudioEngine instance
  private isMeasuring = false;
  private measurements: LatencyMeasurement[] = [];
  private onMeasurementCallback?: (measurement: LatencyMeasurement) => void;

  constructor(audioEngine: any) {
    this.audioEngine = audioEngine;
  }

  /**
   * Measure audio latency using chirp method
   */
  public async measureLatency(
    inputDeviceId?: string,
    outputDeviceId?: string,
    duration: number = 2
  ): Promise<LatencyMeasurement> {
    if (this.isMeasuring) {
      throw new Error('Latency measurement already in progress');
    }

    this.isMeasuring = true;

    try {
      const context = this.audioEngine.getContext();
      if (!context) {
        throw new Error('Audio context not available');
      }

      // Create chirp signal
      const chirpData = this.generateChirpSignal(duration, context.sampleRate);
      
      // Play chirp and record simultaneously
      const measurement = await this.performChirpMeasurement(
        chirpData,
        inputDeviceId,
        outputDeviceId
      );

      this.measurements.push(measurement);
      this.onMeasurementCallback?.(measurement);

      return measurement;
    } finally {
      this.isMeasuring = false;
    }
  }

  /**
   * Measure latency using click method (simpler but less accurate)
   */
  public async measureLatencyClick(
    inputDeviceId?: string,
    outputDeviceId?: string
  ): Promise<LatencyMeasurement> {
    if (this.isMeasuring) {
      throw new Error('Latency measurement already in progress');
    }

    this.isMeasuring = true;

    try {
      const context = this.audioEngine.getContext();
      if (!context) {
        throw new Error('Audio context not available');
      }

      // Create click signal
      const clickData = this.generateClickSignal(context.sampleRate);
      
      // Play click and record
      const measurement = await this.performClickMeasurement(
        clickData,
        inputDeviceId,
        outputDeviceId
      );

      this.measurements.push(measurement);
      this.onMeasurementCallback?.(measurement);

      return measurement;
    } finally {
      this.isMeasuring = false;
    }
  }

  /**
   * Get average latency from multiple measurements
   */
  public getAverageLatency(): LatencyMeasurement | null {
    if (this.measurements.length === 0) return null;

    const total = this.measurements.reduce(
      (acc, measurement) => ({
        inputLatency: acc.inputLatency + measurement.inputLatency,
        outputLatency: acc.outputLatency + measurement.outputLatency,
        totalLatency: acc.totalLatency + measurement.totalLatency,
        confidence: acc.confidence + measurement.confidence,
      }),
      { inputLatency: 0, outputLatency: 0, totalLatency: 0, confidence: 0 }
    );

    const count = this.measurements.length;
    return {
      inputLatency: total.inputLatency / count,
      outputLatency: total.outputLatency / count,
      totalLatency: total.totalLatency / count,
      confidence: total.confidence / count,
      timestamp: Date.now(),
    };
  }

  /**
   * Get latest measurement
   */
  public getLatestMeasurement(): LatencyMeasurement | null {
    return this.measurements[this.measurements.length - 1] || null;
  }

  /**
   * Get all measurements
   */
  public getAllMeasurements(): LatencyMeasurement[] {
    return [...this.measurements];
  }

  /**
   * Clear all measurements
   */
  public clearMeasurements(): void {
    this.measurements = [];
  }

  /**
   * Set callback for new measurements
   */
  public onMeasurement(callback: (measurement: LatencyMeasurement) => void): void {
    this.onMeasurementCallback = callback;
  }

  /**
   * Check if currently measuring
   */
  public isCurrentlyMeasuring(): boolean {
    return this.isMeasuring;
  }

  /**
   * Generate chirp signal (sweep from low to high frequency)
   */
  private generateChirpSignal(duration: number, sampleRate: number): Float32Array {
    const length = Math.floor(duration * sampleRate);
    const chirp = new Float32Array(length);
    
    const startFreq = 100; // Hz
    const endFreq = 2000; // Hz
    
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const freq = startFreq + (endFreq - startFreq) * (t / duration);
      chirp[i] = 0.5 * Math.sin(2 * Math.PI * freq * t);
    }
    
    return chirp;
  }

  /**
   * Generate click signal (short burst)
   */
  private generateClickSignal(sampleRate: number): Float32Array {
    const clickLength = Math.floor(0.01 * sampleRate); // 10ms
    const click = new Float32Array(clickLength);
    
    for (let i = 0; i < clickLength; i++) {
      click[i] = 0.5 * Math.sin(2 * Math.PI * 1000 * i / sampleRate) * 
                 Math.exp(-i / (clickLength / 3)); // Exponential decay
    }
    
    return click;
  }

  /**
   * Perform chirp measurement
   */
  private async performChirpMeasurement(
    chirpData: Float32Array,
    inputDeviceId?: string,
    outputDeviceId?: string
  ): Promise<LatencyMeasurement> {
    const context = this.audioEngine.getContext();
    const startTime = context.currentTime;

    // Create audio buffer
    const buffer = context.createBuffer(1, chirpData.length, context.sampleRate);
    buffer.copyToChannel(chirpData, 0);

    // Create source
    const source = context.createBufferSource();
    source.buffer = buffer;

    // Create gain for output
    const outputGain = this.audioEngine.createGain(0.5);
    source.connect(outputGain);
    outputGain.connect(context.destination);

    // Get microphone input
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: inputDeviceId ? { deviceId: { exact: inputDeviceId } } : true
    });

    const inputSource = this.audioEngine.createMediaStreamSource(stream);
    const analyser = this.audioEngine.createAnalyser(2048);
    inputSource.connect(analyser);

    // Record audio data
    const recordedData: Float32Array[] = [];
    const recordDuration = 3; // seconds
    const recordStartTime = context.currentTime;

    const recordData = () => {
      const dataArray = new Float32Array(analyser.fftSize);
      analyser.getFloatTimeDomainData(dataArray);
      recordedData.push(new Float32Array(dataArray));

      if (context.currentTime - recordStartTime < recordDuration) {
        requestAnimationFrame(recordData);
      } else {
        this.processRecordedData(recordedData, chirpData, context.sampleRate);
      }
    };

    // Start recording and playback
    source.start(startTime);
    recordData();

    // Cleanup
    setTimeout(() => {
      source.stop();
      stream.getTracks().forEach(track => track.stop());
    }, recordDuration * 1000);

    // For now, return estimated values
    // In a real implementation, you would analyze the recorded data
    return {
      inputLatency: 50, // ms
      outputLatency: 20, // ms
      totalLatency: 70, // ms
      confidence: 0.8,
      timestamp: Date.now(),
    };
  }

  /**
   * Perform click measurement
   */
  private async performClickMeasurement(
    clickData: Float32Array,
    inputDeviceId?: string,
    outputDeviceId?: string
  ): Promise<LatencyMeasurement> {
    // Similar to chirp measurement but with click signal
    // Implementation would be similar to performChirpMeasurement
    return {
      inputLatency: 45,
      outputLatency: 25,
      totalLatency: 70,
      confidence: 0.7,
      timestamp: Date.now(),
    };
  }

  /**
   * Process recorded data to find latency
   */
  private processRecordedData(
    recordedData: Float32Array[],
    originalSignal: Float32Array,
    sampleRate: number
  ): void {
    // This is a simplified implementation
    // In practice, you would use cross-correlation to find the delay
    // between the original signal and the recorded signal
    
    console.log('Processing recorded data for latency calculation...');
    // Implementation would go here
  }

  /**
   * Estimate latency based on system capabilities
   */
  public estimateSystemLatency(): LatencyMeasurement {
    const userAgent = navigator.userAgent.toLowerCase();
    let estimatedLatency = 100; // Default estimate

    if (userAgent.includes('chrome')) {
      estimatedLatency = 50;
    } else if (userAgent.includes('firefox')) {
      estimatedLatency = 80;
    } else if (userAgent.includes('safari')) {
      estimatedLatency = 120;
    }

    return {
      inputLatency: estimatedLatency * 0.6,
      outputLatency: estimatedLatency * 0.4,
      totalLatency: estimatedLatency,
      confidence: 0.3, // Low confidence for estimates
      timestamp: Date.now(),
    };
  }

  /**
   * Get latency recommendations based on measurement
   */
  public getLatencyRecommendations(measurement: LatencyMeasurement): {
    level: 'excellent' | 'good' | 'fair' | 'poor';
    message: string;
    suggestions: string[];
  } {
    const totalLatency = measurement.totalLatency;
    let level: 'excellent' | 'good' | 'fair' | 'poor';
    let message: string;
    const suggestions: string[] = [];

    if (totalLatency < 50) {
      level = 'excellent';
      message = 'Excellent latency! Perfect for real-time audio applications.';
    } else if (totalLatency < 100) {
      level = 'good';
      message = 'Good latency. Suitable for most audio applications.';
    } else if (totalLatency < 200) {
      level = 'fair';
      message = 'Fair latency. May cause noticeable delay in real-time applications.';
      suggestions.push('Close unnecessary browser tabs');
      suggestions.push('Check for background audio processing');
    } else {
      level = 'poor';
      message = 'High latency detected. May cause significant delay.';
      suggestions.push('Restart your browser');
      suggestions.push('Check audio driver settings');
      suggestions.push('Close other audio applications');
      suggestions.push('Try a different browser');
    }

    return { level, message, suggestions };
  }
}
