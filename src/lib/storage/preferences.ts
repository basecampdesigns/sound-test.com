/**
 * Preferences storage utility for managing user preferences
 */

export interface UserPreferences {
  // Audio device preferences
  selectedInputDeviceId?: string;
  selectedOutputDeviceId?: string;
  
  // UI preferences
  theme: 'light' | 'dark' | 'system';
  language: string;
  
  // Audio preferences
  masterVolume: number;
  defaultSampleRate: number;
  
  // Tool-specific preferences
  tuner: {
    referenceFrequency: number;
    instrument: string;
    tuning: string;
  };
  
  metronome: {
    defaultTempo: number;
    defaultTimeSignature: string;
    defaultAccentPattern: string;
  };
  
  generator: {
    defaultWaveform: string;
    defaultFrequency: number;
    defaultVolume: number;
  };
  
  recorder: {
    defaultFormat: string;
    maxRecordingDuration: number;
  };
  
  // Privacy preferences
  analyticsEnabled: boolean;
  crashReportingEnabled: boolean;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'system',
  language: 'en',
  masterVolume: 0.8,
  defaultSampleRate: 44100,
  
  tuner: {
    referenceFrequency: 440,
    instrument: 'guitar',
    tuning: 'standard',
  },
  
  metronome: {
    defaultTempo: 120,
    defaultTimeSignature: '4/4',
    defaultAccentPattern: 'normal',
  },
  
  generator: {
    defaultWaveform: 'sine',
    defaultFrequency: 440,
    defaultVolume: 0.5,
  },
  
  recorder: {
    defaultFormat: 'wav',
    maxRecordingDuration: 300, // 5 minutes
  },
  
  analyticsEnabled: false,
  crashReportingEnabled: false,
};

export class PreferencesManager {
  private static instance: PreferencesManager;
  private preferences: UserPreferences;
  private listeners: Set<(preferences: UserPreferences) => void> = new Set();

  private constructor() {
    this.preferences = this.loadPreferences();
  }

  public static getInstance(): PreferencesManager {
    if (!PreferencesManager.instance) {
      PreferencesManager.instance = new PreferencesManager();
    }
    return PreferencesManager.instance;
  }

  /**
   * Get all preferences
   */
  public getPreferences(): UserPreferences {
    return { ...this.preferences };
  }

  /**
   * Get a specific preference value
   */
  public getPreference<K extends keyof UserPreferences>(
    key: K
  ): UserPreferences[K] {
    return this.preferences[key];
  }

  /**
   * Get a nested preference value
   */
  public getNestedPreference<K extends keyof UserPreferences, N extends keyof UserPreferences[K]>(
    key: K,
    nestedKey: N
  ): UserPreferences[K][N] {
    const pref = this.preferences[key] as any;
    return pref?.[nestedKey] as UserPreferences[K][N];
  }

  /**
   * Set a preference value
   */
  public setPreference<K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K]
  ): void {
    this.preferences[key] = value;
    this.savePreferences();
    this.notifyListeners();
  }

  /**
   * Set a nested preference value
   */
  public setNestedPreference<K extends keyof UserPreferences, N extends keyof UserPreferences[K]>(
    key: K,
    nestedKey: N,
    value: UserPreferences[K][N]
  ): void {
    const currentPref = this.preferences[key] as any || {};
    this.preferences[key] = { ...currentPref, [nestedKey]: value } as UserPreferences[K];
    this.savePreferences();
    this.notifyListeners();
  }

  /**
   * Update multiple preferences at once
   */
  public updatePreferences(updates: Partial<UserPreferences>): void {
    this.preferences = { ...this.preferences, ...updates };
    this.savePreferences();
    this.notifyListeners();
  }

  /**
   * Reset preferences to default values
   */
  public resetPreferences(): void {
    this.preferences = { ...DEFAULT_PREFERENCES };
    this.savePreferences();
    this.notifyListeners();
  }

  /**
   * Reset specific preference to default
   */
  public resetPreference<K extends keyof UserPreferences>(key: K): void {
    this.preferences[key] = DEFAULT_PREFERENCES[key];
    this.savePreferences();
    this.notifyListeners();
  }

  /**
   * Subscribe to preference changes
   */
  public subscribe(listener: (preferences: UserPreferences) => void): () => void {
    this.listeners.add(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Check if localStorage is available
   */
  private isLocalStorageAvailable(): boolean {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Load preferences from localStorage
   */
  private loadPreferences(): UserPreferences {
    if (!this.isLocalStorageAvailable()) {
      return { ...DEFAULT_PREFERENCES };
    }

    try {
      const stored = localStorage.getItem('sound-test-preferences');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Merge with defaults to handle new preferences
        return { ...DEFAULT_PREFERENCES, ...parsed };
      }
    } catch (error) {
      console.warn('Failed to load preferences from localStorage:', error);
    }

    return { ...DEFAULT_PREFERENCES };
  }

  /**
   * Save preferences to localStorage
   */
  private savePreferences(): void {
    if (!this.isLocalStorageAvailable()) {
      return;
    }

    try {
      localStorage.setItem('sound-test-preferences', JSON.stringify(this.preferences));
    } catch (error) {
      console.warn('Failed to save preferences to localStorage:', error);
    }
  }

  /**
   * Notify listeners of preference changes
   */
  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.preferences);
      } catch (error) {
        console.warn('Error in preference listener:', error);
      }
    });
  }

  /**
   * Export preferences as JSON
   */
  public exportPreferences(): string {
    return JSON.stringify(this.preferences, null, 2);
  }

  /**
   * Import preferences from JSON
   */
  public importPreferences(json: string): boolean {
    try {
      const imported = JSON.parse(json);
      
      // Validate the imported preferences
      if (this.validatePreferences(imported)) {
        this.preferences = { ...DEFAULT_PREFERENCES, ...imported };
        this.savePreferences();
        this.notifyListeners();
        return true;
      }
      
      return false;
    } catch (error) {
      console.warn('Failed to import preferences:', error);
      return false;
    }
  }

  /**
   * Validate preferences object
   */
  private validatePreferences(preferences: any): boolean {
    // Basic validation - check if it's an object
    if (typeof preferences !== 'object' || preferences === null) {
      return false;
    }

    // Check required properties exist
    const requiredProps: (keyof UserPreferences)[] = [
      'theme', 'language', 'masterVolume', 'defaultSampleRate'
    ];

    for (const prop of requiredProps) {
      if (!(prop in preferences)) {
        return false;
      }
    }

    // Validate specific types
    if (typeof preferences.theme !== 'string' || 
        !['light', 'dark', 'system'].includes(preferences.theme)) {
      return false;
    }

    if (typeof preferences.masterVolume !== 'number' || 
        preferences.masterVolume < 0 || preferences.masterVolume > 1) {
      return false;
    }

    return true;
  }

  /**
   * Clear all preferences (reset to defaults)
   */
  public clearPreferences(): void {
    if (this.isLocalStorageAvailable()) {
      localStorage.removeItem('sound-test-preferences');
    }
    this.preferences = { ...DEFAULT_PREFERENCES };
    this.notifyListeners();
  }

  /**
   * Get preferences for a specific tool
   */
  public getToolPreferences<K extends keyof UserPreferences>(
    tool: K
  ): UserPreferences[K] {
    return this.preferences[tool];
  }

  /**
   * Set preferences for a specific tool
   */
  public setToolPreferences<K extends keyof UserPreferences>(
    tool: K,
    preferences: UserPreferences[K]
  ): void {
    this.preferences[tool] = preferences;
    this.savePreferences();
    this.notifyListeners();
  }
}

// Export singleton instance
export const preferences = PreferencesManager.getInstance();
