/**
 * DeviceManager - Handles audio device enumeration and selection
 */

export interface AudioDevice {
  deviceId: string;
  label: string;
  kind: MediaDeviceKind;
  groupId: string;
}

export class DeviceManager {
  private devices: MediaDeviceInfo[] = [];
  private isInitialized = false;
  private onDeviceChangeCallback?: (devices: MediaDeviceInfo[]) => void;

  constructor() {
    this.setupDeviceChangeListener();
  }

  /**
   * Initialize device enumeration
   */
  public async initialize(): Promise<MediaDeviceInfo[]> {
    try {
      // Request permission for microphone access
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Enumerate devices
      this.devices = await navigator.mediaDevices.enumerateDevices();
      this.isInitialized = true;
      
      return this.devices;
    } catch (error) {
      console.error('Failed to initialize device manager:', error);
      throw new Error('Failed to access audio devices. Please check permissions.');
    }
  }

  /**
   * Get all audio input devices (microphones)
   */
  public getInputDevices(): MediaDeviceInfo[] {
    return this.devices.filter(device => device.kind === 'audioinput');
  }

  /**
   * Get all audio output devices (speakers/headphones)
   */
  public getOutputDevices(): MediaDeviceInfo[] {
    return this.devices.filter(device => device.kind === 'audiooutput');
  }

  /**
   * Get default input device
   */
  public getDefaultInputDevice(): MediaDeviceInfo | null {
    const inputDevices = this.getInputDevices();
    return inputDevices.find(device => device.deviceId === 'default') || inputDevices[0] || null;
  }

  /**
   * Get default output device
   */
  public getDefaultOutputDevice(): MediaDeviceInfo | null {
    const outputDevices = this.getOutputDevices();
    return outputDevices.find(device => device.deviceId === 'default') || outputDevices[0] || null;
  }

  /**
   * Get device by ID
   */
  public getDeviceById(deviceId: string): MediaDeviceInfo | null {
    return this.devices.find(device => device.deviceId === deviceId) || null;
  }

  /**
   * Get device by label
   */
  public getDeviceByLabel(label: string): MediaDeviceInfo | null {
    return this.devices.find(device => device.label === label) || null;
  }

  /**
   * Check if device is available
   */
  public isDeviceAvailable(deviceId: string): boolean {
    return this.devices.some(device => device.deviceId === deviceId);
  }

  /**
   * Refresh device list
   */
  public async refreshDevices(): Promise<MediaDeviceInfo[]> {
    try {
      this.devices = await navigator.mediaDevices.enumerateDevices();
      this.onDeviceChangeCallback?.(this.devices);
      return this.devices;
    } catch (error) {
      console.error('Failed to refresh devices:', error);
      throw error;
    }
  }

  /**
   * Set callback for device changes
   */
  public onDeviceChange(callback: (devices: MediaDeviceInfo[]) => void): void {
    this.onDeviceChangeCallback = callback;
  }

  /**
   * Get device capabilities
   */
  public async getDeviceCapabilities(deviceId: string): Promise<MediaTrackCapabilities | null> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { deviceId: { exact: deviceId } }
      });
      
      const audioTrack = stream.getAudioTracks()[0];
      const capabilities = audioTrack.getCapabilities();
      
      // Stop the stream to free resources
      stream.getTracks().forEach(track => track.stop());
      
      return capabilities;
    } catch (error) {
      console.error('Failed to get device capabilities:', error);
      return null;
    }
  }

  /**
   * Get device constraints
   */
  public async getDeviceConstraints(deviceId: string): Promise<MediaTrackConstraints | null> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { deviceId: { exact: deviceId } }
      });
      
      const audioTrack = stream.getAudioTracks()[0];
      const constraints = audioTrack.getConstraints();
      
      // Stop the stream to free resources
      stream.getTracks().forEach(track => track.stop());
      
      return constraints;
    } catch (error) {
      console.error('Failed to get device constraints:', error);
      return null;
    }
  }

  /**
   * Check if getUserMedia is supported
   */
  public static isGetUserMediaSupported(): boolean {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }

  /**
   * Check if enumerateDevices is supported
   */
  public static isEnumerateDevicesSupported(): boolean {
    return !!(navigator.mediaDevices && navigator.mediaDevices.enumerateDevices);
  }

  /**
   * Check if audio input is supported
   */
  public static isAudioInputSupported(): boolean {
    return DeviceManager.isGetUserMediaSupported();
  }

  /**
   * Check if audio output is supported
   */
  public static isAudioOutputSupported(): boolean {
    return 'AudioContext' in window || 'webkitAudioContext' in window;
  }

  /**
   * Get browser audio capabilities
   */
  public static getBrowserCapabilities(): {
    getUserMedia: boolean;
    enumerateDevices: boolean;
    audioInput: boolean;
    audioOutput: boolean;
    webAudio: boolean;
  } {
    return {
      getUserMedia: DeviceManager.isGetUserMediaSupported(),
      enumerateDevices: DeviceManager.isEnumerateDevicesSupported(),
      audioInput: DeviceManager.isAudioInputSupported(),
      audioOutput: DeviceManager.isAudioOutputSupported(),
      webAudio: DeviceManager.isAudioOutputSupported(),
    };
  }

  /**
   * Setup device change listener
   */
  private setupDeviceChangeListener(): void {
    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', () => {
        this.refreshDevices().catch(console.error);
      });
    }
  }

  /**
   * Get device info for display
   */
  public getDeviceInfo(device: MediaDeviceInfo): {
    id: string;
    label: string;
    kind: string;
    isDefault: boolean;
    displayName: string;
  } {
    const isDefault = device.deviceId === 'default';
    const displayName = device.label || `${this.getDeviceTypeName(device.kind)} ${device.deviceId.slice(0, 8)}`;
    
    return {
      id: device.deviceId,
      label: device.label,
      kind: device.kind,
      isDefault,
      displayName,
    };
  }

  /**
   * Get device type name
   */
  private getDeviceTypeName(kind: MediaDeviceKind): string {
    switch (kind) {
      case 'audioinput':
        return 'Microphone';
      case 'audiooutput':
        return 'Speaker';
      case 'videoinput':
        return 'Camera';
      default:
        return 'Device';
    }
  }

  /**
   * Check if device manager is initialized
   */
  public isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Get all devices
   */
  public getAllDevices(): MediaDeviceInfo[] {
    return [...this.devices];
  }

  /**
   * Get devices by group ID
   */
  public getDevicesByGroup(groupId: string): MediaDeviceInfo[] {
    return this.devices.filter(device => device.groupId === groupId);
  }

  /**
   * Find devices with similar labels (for grouping)
   */
  public findSimilarDevices(device: MediaDeviceInfo): MediaDeviceInfo[] {
    if (!device.label) return [device];
    
    const baseName = device.label.split(' ')[0];
    return this.devices.filter(d => 
      d.groupId === device.groupId || 
      (d.label && d.label.startsWith(baseName))
    );
  }
}
