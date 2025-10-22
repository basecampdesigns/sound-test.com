"use client";

import { useState, useEffect, useCallback, useRef } from 'react';

export interface UseMediaStreamOptions {
  audio?: boolean | MediaTrackConstraints;
  video?: boolean | MediaTrackConstraints;
  deviceId?: string;
  autoStart?: boolean;
  onAudioLevel?: (level: number) => void;
}

export interface UseMediaStreamReturn {
  stream: MediaStream | null;
  isActive: boolean;
  isLoading: boolean;
  error: string | null;
  startStream: () => Promise<void>;
  stopStream: () => void;
  switchDevice: (deviceId: string) => Promise<void>;
  getAudioLevel: () => number;
  hasPermission: boolean;
  analyserNode: AnalyserNode | null;
}

export function useMediaStream(options: UseMediaStreamOptions = {}): UseMediaStreamReturn {
  const {
    audio = true,
    video = false,
    deviceId,
    autoStart = false,
    onAudioLevel,
  } = options;

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState(false);

  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);

  const startStream = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Stop existing stream
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      // Create constraints
      const constraints: MediaStreamConstraints = {
        audio: deviceId ? { deviceId: { exact: deviceId } } : audio,
        video,
      };

      // Get user media
      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(newStream);
      setIsActive(true);
      setHasPermission(true);

      // Set up audio analysis
      if (audio && newStream.getAudioTracks().length > 0) {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const source = audioContext.createMediaStreamSource(newStream);
        const analyser = audioContext.createAnalyser();
        
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.8;
        
        source.connect(analyser);
        
        audioContextRef.current = audioContext;
        analyserRef.current = analyser;
        dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);

        // Start audio level monitoring if callback is provided
        if (onAudioLevel) {
          const monitorAudioLevel = () => {
            if (analyserRef.current && dataArrayRef.current) {
              const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
              analyserRef.current.getByteFrequencyData(dataArray);
              
              // Calculate RMS level
              let sum = 0;
              for (let i = 0; i < dataArray.length; i++) {
                sum += dataArray[i] * dataArray[i];
              }
              const rms = Math.sqrt(sum / dataArray.length);
              const normalizedLevel = rms / 255;
              
              onAudioLevel(normalizedLevel);
            }
            
            if (isActive) {
              requestAnimationFrame(monitorAudioLevel);
            }
          };
          
          monitorAudioLevel();
        }
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to access media stream';
      setError(errorMessage);
      setHasPermission(false);
      
      // Handle specific permission errors
      if (err instanceof DOMException) {
        switch (err.name) {
          case 'NotAllowedError':
            setError('Microphone access denied. Please allow microphone access and try again.');
            break;
          case 'NotFoundError':
            setError('No microphone found. Please connect a microphone and try again.');
            break;
          case 'NotReadableError':
            setError('Microphone is being used by another application. Please close other applications and try again.');
            break;
          case 'OverconstrainedError':
            setError('Microphone constraints cannot be satisfied. Please try a different microphone.');
            break;
          default:
            setError(`Microphone error: ${err.message}`);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [stream, audio, video, deviceId]);

  const stopStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setIsActive(false);
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    analyserRef.current = null;
    dataArrayRef.current = null;
  }, [stream]);

  const switchDevice = useCallback(async (newDeviceId: string) => {
    await startStream();
  }, [startStream]);

  const getAudioLevel = useCallback((): number => {
    if (!analyserRef.current) {
      return 0;
    }

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);
    
    // Calculate RMS level
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i] * dataArray[i];
    }
    
    const rms = Math.sqrt(sum / dataArray.length);
    return rms / 255; // Normalize to 0-1
  }, []);

  // Auto-start if enabled
  useEffect(() => {
    if (autoStart && !isActive && !isLoading) {
      startStream();
    }
  }, [autoStart, isActive, isLoading, startStream]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  return {
    stream,
    isActive,
    isLoading,
    error,
    startStream,
    stopStream,
    switchDevice,
    getAudioLevel,
    hasPermission,
    analyserNode: analyserRef.current,
  };
}
