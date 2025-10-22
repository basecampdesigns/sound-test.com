/**
 * Audio utility functions for frequency conversion, decibel math, and other audio calculations
 */

// Musical note frequencies (A4 = 440Hz)
const NOTE_FREQUENCIES: Record<string, number> = {
  'C': 16.35,
  'C#': 17.32,
  'Db': 17.32,
  'D': 18.35,
  'D#': 19.45,
  'Eb': 19.45,
  'E': 20.60,
  'F': 21.83,
  'F#': 23.12,
  'Gb': 23.12,
  'G': 24.50,
  'G#': 25.96,
  'Ab': 25.96,
  'A': 27.50,
  'A#': 29.14,
  'Bb': 29.14,
  'B': 30.87,
};

// Note names for chromatic scale
const CHROMATIC_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/**
 * Convert frequency to musical note
 */
export function frequencyToNote(frequency: number, referenceA4: number = 440): {
  note: string;
  octave: number;
  cents: number;
  frequency: number;
} {
  if (frequency <= 0) {
    return { note: 'C', octave: 0, cents: 0, frequency: 0 };
  }

  // Calculate the number of semitones from A4
  const semitones = 12 * Math.log2(frequency / referenceA4);
  const roundedSemitones = Math.round(semitones);
  const cents = Math.round((semitones - roundedSemitones) * 100);

  // Calculate octave and note
  const octave = Math.floor((roundedSemitones + 9) / 12) + 4; // A4 is in octave 4
  const noteIndex = ((roundedSemitones % 12) + 12) % 12;
  const note = CHROMATIC_NOTES[noteIndex];

  return {
    note,
    octave,
    cents,
    frequency,
  };
}

/**
 * Convert musical note to frequency
 */
export function noteToFrequency(note: string, octave: number, referenceA4: number = 440): number {
  const baseFrequency = NOTE_FREQUENCIES[note];
  if (!baseFrequency) {
    throw new Error(`Invalid note: ${note}`);
  }

  // Calculate frequency based on octave
  return baseFrequency * Math.pow(2, octave);
}

/**
 * Convert frequency to MIDI note number
 */
export function frequencyToMidi(frequency: number, referenceA4: number = 440): number {
  return Math.round(12 * Math.log2(frequency / referenceA4) + 69);
}

/**
 * Convert MIDI note number to frequency
 */
export function midiToFrequency(midiNote: number, referenceA4: number = 440): number {
  return referenceA4 * Math.pow(2, (midiNote - 69) / 12);
}

/**
 * Convert linear amplitude to decibels
 */
export function amplitudeToDb(amplitude: number): number {
  if (amplitude <= 0) return -Infinity;
  return 20 * Math.log10(amplitude);
}

/**
 * Convert decibels to linear amplitude
 */
export function dbToAmplitude(db: number): number {
  return Math.pow(10, db / 20);
}

/**
 * Convert decibels to percentage (0-100)
 */
export function dbToPercentage(db: number, minDb: number = -60, maxDb: number = 0): number {
  const clampedDb = Math.max(minDb, Math.min(maxDb, db));
  return ((clampedDb - minDb) / (maxDb - minDb)) * 100;
}

/**
 * Convert percentage to decibels
 */
export function percentageToDb(percentage: number, minDb: number = -60, maxDb: number = 0): number {
  const clampedPercentage = Math.max(0, Math.min(100, percentage));
  return minDb + (clampedPercentage / 100) * (maxDb - minDb);
}

/**
 * Calculate RMS (Root Mean Square) for audio data
 */
export function calculateRMS(audioData: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < audioData.length; i++) {
    sum += audioData[i] * audioData[i];
  }
  return Math.sqrt(sum / audioData.length);
}

/**
 * Calculate peak value for audio data
 */
export function calculatePeak(audioData: Float32Array): number {
  let peak = 0;
  for (let i = 0; i < audioData.length; i++) {
    peak = Math.max(peak, Math.abs(audioData[i]));
  }
  return peak;
}

/**
 * Apply smoothing to audio data (simple moving average)
 */
export function smoothAudioData(audioData: Float32Array, smoothingFactor: number = 0.8): Float32Array {
  const smoothed = new Float32Array(audioData.length);
  smoothed[0] = audioData[0];
  
  for (let i = 1; i < audioData.length; i++) {
    smoothed[i] = smoothingFactor * smoothed[i - 1] + (1 - smoothingFactor) * audioData[i];
  }
  
  return smoothed;
}

/**
 * Generate a sine wave
 */
export function generateSineWave(
  frequency: number,
  duration: number,
  sampleRate: number = 44100,
  amplitude: number = 1
): Float32Array {
  const length = Math.floor(duration * sampleRate);
  const wave = new Float32Array(length);
  const omega = 2 * Math.PI * frequency / sampleRate;
  
  for (let i = 0; i < length; i++) {
    wave[i] = amplitude * Math.sin(omega * i);
  }
  
  return wave;
}

/**
 * Generate a square wave
 */
export function generateSquareWave(
  frequency: number,
  duration: number,
  sampleRate: number = 44100,
  amplitude: number = 1
): Float32Array {
  const length = Math.floor(duration * sampleRate);
  const wave = new Float32Array(length);
  const period = sampleRate / frequency;
  
  for (let i = 0; i < length; i++) {
    wave[i] = amplitude * (Math.sin(2 * Math.PI * frequency * i / sampleRate) > 0 ? 1 : -1);
  }
  
  return wave;
}

/**
 * Generate a triangle wave
 */
export function generateTriangleWave(
  frequency: number,
  duration: number,
  sampleRate: number = 44100,
  amplitude: number = 1
): Float32Array {
  const length = Math.floor(duration * sampleRate);
  const wave = new Float32Array(length);
  const period = sampleRate / frequency;
  
  for (let i = 0; i < length; i++) {
    const t = (i % period) / period;
    wave[i] = amplitude * (t < 0.5 ? 4 * t - 1 : 3 - 4 * t);
  }
  
  return wave;
}

/**
 * Generate a sawtooth wave
 */
export function generateSawtoothWave(
  frequency: number,
  duration: number,
  sampleRate: number = 44100,
  amplitude: number = 1
): Float32Array {
  const length = Math.floor(duration * sampleRate);
  const wave = new Float32Array(length);
  const period = sampleRate / frequency;
  
  for (let i = 0; i < length; i++) {
    const t = (i % period) / period;
    wave[i] = amplitude * (2 * t - 1);
  }
  
  return wave;
}

/**
 * Generate white noise
 */
export function generateWhiteNoise(
  duration: number,
  sampleRate: number = 44100,
  amplitude: number = 1
): Float32Array {
  const length = Math.floor(duration * sampleRate);
  const noise = new Float32Array(length);
  
  for (let i = 0; i < length; i++) {
    noise[i] = amplitude * (2 * Math.random() - 1);
  }
  
  return noise;
}

/**
 * Generate pink noise (1/f noise)
 */
export function generatePinkNoise(
  duration: number,
  sampleRate: number = 44100,
  amplitude: number = 1
): Float32Array {
  const length = Math.floor(duration * sampleRate);
  const noise = new Float32Array(length);
  
  // Simple pink noise generation using filtering
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  
  for (let i = 0; i < length; i++) {
    const white = 2 * Math.random() - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    
    noise[i] = amplitude * (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362);
    b6 = white * 0.115926;
  }
  
  return noise;
}

/**
 * Generate brown noise (1/f^2 noise)
 */
export function generateBrownNoise(
  duration: number,
  sampleRate: number = 44100,
  amplitude: number = 1
): Float32Array {
  const length = Math.floor(duration * sampleRate);
  const noise = new Float32Array(length);
  
  let lastValue = 0;
  for (let i = 0; i < length; i++) {
    const white = 2 * Math.random() - 1;
    lastValue = 0.99 * lastValue + 0.1 * white;
    noise[i] = amplitude * lastValue;
  }
  
  return noise;
}

/**
 * Apply low-pass filter to audio data
 */
export function applyLowPassFilter(
  audioData: Float32Array,
  cutoffFrequency: number,
  sampleRate: number = 44100
): Float32Array {
  const filtered = new Float32Array(audioData.length);
  const rc = 1 / (2 * Math.PI * cutoffFrequency);
  const dt = 1 / sampleRate;
  const alpha = dt / (rc + dt);
  
  filtered[0] = audioData[0];
  for (let i = 1; i < audioData.length; i++) {
    filtered[i] = filtered[i - 1] + alpha * (audioData[i] - filtered[i - 1]);
  }
  
  return filtered;
}

/**
 * Apply high-pass filter to audio data
 */
export function applyHighPassFilter(
  audioData: Float32Array,
  cutoffFrequency: number,
  sampleRate: number = 44100
): Float32Array {
  const filtered = new Float32Array(audioData.length);
  const rc = 1 / (2 * Math.PI * cutoffFrequency);
  const dt = 1 / sampleRate;
  const alpha = rc / (rc + dt);
  
  filtered[0] = audioData[0];
  for (let i = 1; i < audioData.length; i++) {
    filtered[i] = alpha * (filtered[i - 1] + audioData[i] - audioData[i - 1]);
  }
  
  return filtered;
}

/**
 * Normalize audio data to prevent clipping
 */
export function normalizeAudio(audioData: Float32Array, targetPeak: number = 0.95): Float32Array {
  const peak = calculatePeak(audioData);
  if (peak === 0) return audioData;
  
  const normalized = new Float32Array(audioData.length);
  const factor = targetPeak / peak;
  
  for (let i = 0; i < audioData.length; i++) {
    normalized[i] = audioData[i] * factor;
  }
  
  return normalized;
}

/**
 * Convert audio data to WAV format
 */
export function audioDataToWav(
  audioData: Float32Array,
  sampleRate: number = 44100,
  numChannels: number = 1
): ArrayBuffer {
  const length = audioData.length;
  const buffer = new ArrayBuffer(44 + length * 2);
  const view = new DataView(buffer);
  
  // WAV header
  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };
  
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, length * 2, true);
  
  // Convert float to 16-bit PCM
  let offset = 44;
  for (let i = 0; i < length; i++) {
    const sample = Math.max(-1, Math.min(1, audioData[i]));
    view.setInt16(offset, sample * 0x7FFF, true);
    offset += 2;
  }
  
  return buffer;
}

/**
 * Calculate frequency from FFT bin
 */
export function binToFrequency(bin: number, fftSize: number, sampleRate: number): number {
  return (bin * sampleRate) / fftSize;
}

/**
 * Calculate FFT bin from frequency
 */
export function frequencyToBin(frequency: number, fftSize: number, sampleRate: number): number {
  return Math.floor((frequency * fftSize) / sampleRate);
}

/**
 * Find peak frequency in frequency data
 */
export function findPeakFrequency(
  frequencyData: Uint8Array | Float32Array,
  fftSize: number,
  sampleRate: number,
  minFrequency: number = 20,
  maxFrequency: number = 20000
): number {
  const minBin = frequencyToBin(minFrequency, fftSize, sampleRate);
  const maxBin = frequencyToBin(maxFrequency, fftSize, sampleRate);
  
  let maxValue = 0;
  let peakBin = minBin;
  
  for (let i = minBin; i <= maxBin && i < frequencyData.length; i++) {
    if (frequencyData[i] > maxValue) {
      maxValue = frequencyData[i];
      peakBin = i;
    }
  }
  
  return binToFrequency(peakBin, fftSize, sampleRate);
}
