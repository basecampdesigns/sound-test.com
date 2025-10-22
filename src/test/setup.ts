import "@testing-library/jest-dom";
import { vi } from "vitest";

// Mock Web Audio API
Object.defineProperty(window, "AudioContext", {
  writable: true,
  value: class MockAudioContext {
    createAnalyser() {
      return {
        fftSize: 2048,
        frequencyBinCount: 1024,
        getByteFrequencyData: () => {},
        getByteTimeDomainData: () => {},
      };
    }
    createGain() {
      return {
        gain: { value: 1 },
        connect: () => {},
        disconnect: () => {},
      };
    }
    createOscillator() {
      return {
        frequency: { value: 440 },
        type: "sine",
        start: () => {},
        stop: () => {},
        connect: () => {},
        disconnect: () => {},
      };
    }
    createMediaStreamSource() {
      return {
        connect: () => {},
        disconnect: () => {},
      };
    }
    resume() {
      return Promise.resolve();
    }
    suspend() {
      return Promise.resolve();
    }
    close() {
      return Promise.resolve();
    }
    state = "running";
  },
});

// Mock MediaDevices API
Object.defineProperty(navigator, "mediaDevices", {
  writable: true,
  value: {
    getUserMedia: () => Promise.resolve(new MediaStream()),
    enumerateDevices: () =>
      Promise.resolve([
        {
          deviceId: "default",
          kind: "audioinput",
          label: "Default Microphone",
        },
        {
          deviceId: "default",
          kind: "audiooutput",
          label: "Default Speaker",
        },
      ]),
  },
});

// Mock MediaRecorder API
Object.defineProperty(window, "MediaRecorder", {
  writable: true,
  value: class MockMediaRecorder {
    constructor() {}
    start() {}
    stop() {}
    pause() {}
    resume() {}
    addEventListener() {}
    removeEventListener() {}
    dispatchEvent() {}
    state = "inactive";
  },
});

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, "localStorage", {
  value: localStorageMock,
});

// Mock URL.createObjectURL
Object.defineProperty(URL, "createObjectURL", {
  writable: true,
  value: vi.fn(() => "mock-url"),
});

Object.defineProperty(URL, "revokeObjectURL", {
  writable: true,
  value: vi.fn(),
});
