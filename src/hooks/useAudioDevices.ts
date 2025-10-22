"use client";

import { useState, useEffect, useCallback } from 'react';
import { DeviceManager } from '@/lib/audio/DeviceManager';

export interface UseAudioDevicesReturn {
  devices: MediaDeviceInfo[];
  inputDevices: MediaDeviceInfo[];
  outputDevices: MediaDeviceInfo[];
  defaultInputDevice: MediaDeviceInfo | null;
  defaultOutputDevice: MediaDeviceInfo | null;
  isLoading: boolean;
  error: string | null;
  refreshDevices: () => Promise<void>;
  getDeviceById: (deviceId: string) => MediaDeviceInfo | null;
  isDeviceAvailable: (deviceId: string) => boolean;
}

export function useAudioDevices(): UseAudioDevicesReturn {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deviceManager] = useState(() => new DeviceManager());

  const refreshDevices = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const newDevices = await deviceManager.refreshDevices();
      setDevices(newDevices);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh devices');
    } finally {
      setIsLoading(false);
    }
  }, [deviceManager]);

  const getDeviceById = useCallback((deviceId: string) => {
    return deviceManager.getDeviceById(deviceId);
  }, [deviceManager]);

  const isDeviceAvailable = useCallback((deviceId: string) => {
    return deviceManager.isDeviceAvailable(deviceId);
  }, [deviceManager]);

  useEffect(() => {
    const initializeDevices = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const initialDevices = await deviceManager.initialize();
        setDevices(initialDevices);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to initialize devices');
      } finally {
        setIsLoading(false);
      }
    };

    initializeDevices();

    // Set up device change listener
    deviceManager.onDeviceChange((newDevices) => {
      setDevices(newDevices);
    });

    return () => {
      // Cleanup if needed
    };
  }, [deviceManager]);

  const inputDevices = devices.filter(device => device.kind === 'audioinput');
  const outputDevices = devices.filter(device => device.kind === 'audiooutput');
  const defaultInputDevice = deviceManager.getDefaultInputDevice();
  const defaultOutputDevice = deviceManager.getDefaultOutputDevice();

  return {
    devices,
    inputDevices,
    outputDevices,
    defaultInputDevice,
    defaultOutputDevice,
    isLoading,
    error,
    refreshDevices,
    getDeviceById,
    isDeviceAvailable,
  };
}
