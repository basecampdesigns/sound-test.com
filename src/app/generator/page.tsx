"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/ad-slot";
import { 
  Play, 
  Pause, 
  Volume2, 
  Download,
  ArrowLeft,
  ArrowRight,
  Settings,
  Info,
  Zap,
  Activity,
  Waves,
  Music
} from "lucide-react";
import Link from "next/link";
import { AudioEngine } from "@/lib/audio/AudioEngine";

export default function GeneratorPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [generatorType, setGeneratorType] = useState<'tone' | 'noise' | 'sweep'>('tone');
  const [frequency, setFrequency] = useState(440);
  const [duration, setDuration] = useState(5);
  const [sweepStartFreq, setSweepStartFreq] = useState(20);
  const [sweepEndFreq, setSweepEndFreq] = useState(20000);
  const [noiseType, setNoiseType] = useState<'white' | 'pink' | 'brown'>('white');
  const [waveform, setWaveform] = useState<'sine' | 'square' | 'sawtooth' | 'triangle'>('sine');
  const [isExporting, setIsExporting] = useState(false);
  
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    const initializeAudio = async () => {
      try {
        const engine = AudioEngine.getInstance();
        await engine.initialize();
        audioEngineRef.current = engine;
      } catch (error) {
        console.error('Failed to initialize audio:', error);
      }
    };

    initializeAudio();

    return () => {
      stopAudio();
    };
  }, []);

  const startTone = async () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      const oscillator = audioEngineRef.current.createOscillator();
      const gainNode = audioEngineRef.current.createGain();

      if (!oscillator || !gainNode) return;

      oscillator.type = waveform;
      oscillator.frequency.value = frequency;
      gainNode.gain.value = volume;

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      oscillatorRef.current = oscillator;
      gainNodeRef.current = gainNode;

      oscillator.start();
      startTimeRef.current = context.currentTime;
      setIsPlaying(true);

      // Auto-stop after duration
      setTimeout(() => {
        stopAudio();
      }, duration * 1000);

    } catch (error) {
      console.error('Failed to start tone:', error);
    }
  };

  const startSweep = async () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      const oscillator = audioEngineRef.current.createOscillator();
      const gainNode = audioEngineRef.current.createGain();

      if (!oscillator || !gainNode) return;

      oscillator.type = waveform;
      oscillator.frequency.value = sweepStartFreq;
      gainNode.gain.value = volume;

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      oscillatorRef.current = oscillator;
      gainNodeRef.current = gainNode;

      oscillator.start();
      startTimeRef.current = context.currentTime;
      setIsPlaying(true);

      // Create frequency sweep
      const sweepDuration = duration;
      const startFreq = sweepStartFreq;
      const endFreq = sweepEndFreq;
      const startTime = context.currentTime;

      oscillator.frequency.setValueAtTime(startFreq, startTime);
      oscillator.frequency.linearRampToValueAtTime(endFreq, startTime + sweepDuration);

      // Auto-stop after duration
      setTimeout(() => {
        stopAudio();
      }, duration * 1000);

    } catch (error) {
      console.error('Failed to start sweep:', error);
    }
  };

  const startNoise = async () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      // Generate noise buffer
      const sampleRate = context.sampleRate;
      const length = sampleRate * duration;
      const buffer = context.createBuffer(1, length, sampleRate);
      const channelData = buffer.getChannelData(0);

      for (let i = 0; i < length; i++) {
        let noise;
        
        switch (noiseType) {
          case 'white':
            noise = (Math.random() * 2 - 1) * 0.1;
            break;
          case 'pink':
            noise = (Math.random() * 2 - 1) * 0.1;
            if (i > 0) {
              noise = channelData[i - 1] * 0.9 + noise * 0.1;
            }
            break;
          case 'brown':
            noise = (Math.random() * 2 - 1) * 0.1;
            if (i > 0) {
              noise = channelData[i - 1] * 0.95 + noise * 0.05;
            }
            break;
          default:
            noise = 0;
        }
        
        channelData[i] = noise;
      }

      const sourceNode = audioEngineRef.current.createBufferSource();
      const gainNode = audioEngineRef.current.createGain();

      if (!sourceNode || !gainNode) return;

      sourceNode.buffer = buffer;
      gainNode.gain.value = volume;

      sourceNode.connect(gainNode);
      gainNode.connect(context.destination);

      sourceNodeRef.current = sourceNode;
      gainNodeRef.current = gainNode;

      sourceNode.start();
      startTimeRef.current = context.currentTime;
      setIsPlaying(true);

      // Auto-stop after duration
      setTimeout(() => {
        stopAudio();
      }, duration * 1000);

    } catch (error) {
      console.error('Failed to start noise:', error);
    }
  };

  const stopAudio = () => {
    if (oscillatorRef.current) {
      try {
        oscillatorRef.current.stop();
        oscillatorRef.current.disconnect();
      } catch (error) {
        // Oscillator might already be stopped
      }
      oscillatorRef.current = null;
    }
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
      } catch (error) {
        // Source might already be stopped
      }
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
  };

  const toggleAudio = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      switch (generatorType) {
        case 'tone':
          startTone();
          break;
        case 'sweep':
          startSweep();
          break;
        case 'noise':
          startNoise();
          break;
      }
    }
  };

  const updateVolume = (value: number) => {
    setVolume(value);
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = value;
    }
  };

  const updateFrequency = (value: number) => {
    setFrequency(value);
    if (oscillatorRef.current && generatorType === 'tone') {
      oscillatorRef.current.frequency.value = value;
    }
  };

  const exportAudio = async () => {
    if (!audioEngineRef.current) return;

    setIsExporting(true);
    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      // Create offline context for rendering
      const offlineContext = new OfflineAudioContext(1, context.sampleRate * duration, context.sampleRate);
      
      let source;
      
      switch (generatorType) {
        case 'tone':
          const oscillator = offlineContext.createOscillator();
          oscillator.type = waveform;
          oscillator.frequency.value = frequency;
          oscillator.connect(offlineContext.destination);
          source = oscillator;
          break;
          
        case 'sweep':
          const sweepOscillator = offlineContext.createOscillator();
          sweepOscillator.type = waveform;
          sweepOscillator.frequency.setValueAtTime(sweepStartFreq, 0);
          sweepOscillator.frequency.linearRampToValueAtTime(sweepEndFreq, duration);
          sweepOscillator.connect(offlineContext.destination);
          source = sweepOscillator;
          break;
          
        case 'noise':
          // Generate noise buffer for offline context
          const noiseLength = offlineContext.sampleRate * duration;
          const noiseBuffer = offlineContext.createBuffer(1, noiseLength, offlineContext.sampleRate);
          const noiseChannelData = noiseBuffer.getChannelData(0);
          
          for (let i = 0; i < noiseLength; i++) {
            let noise;
            switch (noiseType) {
              case 'white':
                noise = (Math.random() * 2 - 1) * 0.1;
                break;
              case 'pink':
                noise = (Math.random() * 2 - 1) * 0.1;
                if (i > 0) {
                  noise = noiseChannelData[i - 1] * 0.9 + noise * 0.1;
                }
                break;
              case 'brown':
                noise = (Math.random() * 2 - 1) * 0.1;
                if (i > 0) {
                  noise = noiseChannelData[i - 1] * 0.95 + noise * 0.05;
                }
                break;
              default:
                noise = 0;
            }
            noiseChannelData[i] = noise;
          }
          
          const noiseSource = offlineContext.createBufferSource();
          noiseSource.buffer = noiseBuffer;
          noiseSource.connect(offlineContext.destination);
          source = noiseSource;
          break;
      }

      // Apply volume
      const gainNode = offlineContext.createGain();
      source.disconnect();
      source.connect(gainNode);
      gainNode.connect(offlineContext.destination);
      gainNode.gain.value = volume;

      // Start source
      if (source.start) {
        source.start();
      }

      // Render audio
      const audioBuffer = await offlineContext.startRendering();
      
      // Convert to WAV
      const wavBlob = audioBufferToWav(audioBuffer);
      
      // Download
      const url = URL.createObjectURL(wavBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `generated-${generatorType}-${Date.now()}.wav`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Failed to export audio:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const audioBufferToWav = (audioBuffer: AudioBuffer): Blob => {
    const length = audioBuffer.length;
    const sampleRate = audioBuffer.sampleRate;
    const arrayBuffer = new ArrayBuffer(44 + length * 2);
    const view = new DataView(arrayBuffer);
    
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
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, length * 2, true);
    
    // Convert float32 to int16
    const channelData = audioBuffer.getChannelData(0);
    let offset = 44;
    for (let i = 0; i < length; i++) {
      const sample = Math.max(-1, Math.min(1, channelData[i]));
      view.setInt16(offset, sample * 0x7FFF, true);
      offset += 2;
    }
    
    return new Blob([arrayBuffer], { type: 'audio/wav' });
  };

  const getGeneratorDescription = (type: string) => {
    const descriptions = {
      tone: 'Generate pure tones at specific frequencies',
      sweep: 'Generate frequency sweeps from low to high',
      noise: 'Generate various types of noise patterns'
    };
    return descriptions[type as keyof typeof descriptions];
  };

  return (
    <div className="container py-8 max-w-4xl">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Link>
              </Button>
            </div>
            <h1 className="text-3xl font-bold">Tone Generator</h1>
            <p className="text-muted-foreground">
              Generate tones, noise, and frequency sweeps
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Complete Feature
          </Badge>
        </div>

        {/* Generator Type Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5 text-blue-600" />
              <span>Generator Type</span>
            </CardTitle>
            <CardDescription>
              {getGeneratorDescription(generatorType)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant={generatorType === 'tone' ? 'default' : 'outline'}
                onClick={() => setGeneratorType('tone')}
                className="flex items-center space-x-2"
              >
                <Music className="h-4 w-4" />
                <span>Tone</span>
              </Button>
              <Button
                variant={generatorType === 'sweep' ? 'default' : 'outline'}
                onClick={() => setGeneratorType('sweep')}
                className="flex items-center space-x-2"
              >
                <Activity className="h-4 w-4" />
                <span>Sweep</span>
              </Button>
              <Button
                variant={generatorType === 'noise' ? 'default' : 'outline'}
                onClick={() => setGeneratorType('noise')}
                className="flex items-center space-x-2"
              >
                <Waves className="h-4 w-4" />
                <span>Noise</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tone Controls */}
        {generatorType === 'tone' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Music className="h-5 w-5 text-purple-600" />
                <span>Tone Controls</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Frequency</label>
                    <span className="text-sm text-muted-foreground">{frequency} Hz</span>
                  </div>
                  <Slider
                    value={[frequency]}
                    onValueChange={([value]) => updateFrequency(value)}
                    min={20}
                    max={20000}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>20 Hz</span>
                    <span>20 kHz</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Waveform</label>
                    <span className="text-sm text-muted-foreground capitalize">{waveform}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['sine', 'square', 'sawtooth', 'triangle'] as const).map((wave) => (
                      <Button
                        key={wave}
                        variant={waveform === wave ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setWaveform(wave)}
                        className="text-xs"
                      >
                        {wave}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Sweep Controls */}
        {generatorType === 'sweep' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-green-600" />
                <span>Sweep Controls</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Start Frequency</label>
                    <span className="text-sm text-muted-foreground">{sweepStartFreq} Hz</span>
                  </div>
                  <Slider
                    value={[sweepStartFreq]}
                    onValueChange={([value]) => setSweepStartFreq(value)}
                    min={20}
                    max={20000}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">End Frequency</label>
                    <span className="text-sm text-muted-foreground">{sweepEndFreq} Hz</span>
                  </div>
                  <Slider
                    value={[sweepEndFreq]}
                    onValueChange={([value]) => setSweepEndFreq(value)}
                    min={20}
                    max={20000}
                    step={1}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Waveform</label>
                  <span className="text-sm text-muted-foreground capitalize">{waveform}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(['sine', 'square', 'sawtooth', 'triangle'] as const).map((wave) => (
                    <Button
                      key={wave}
                      variant={waveform === wave ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setWaveform(wave)}
                      className="text-xs"
                    >
                      {wave}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Noise Controls */}
        {generatorType === 'noise' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Waves className="h-5 w-5 text-orange-600" />
                <span>Noise Controls</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Noise Type</label>
                  <span className="text-sm text-muted-foreground capitalize">{noiseType}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['white', 'pink', 'brown'] as const).map((noise) => (
                    <Button
                      key={noise}
                      variant={noiseType === noise ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setNoiseType(noise)}
                      className="text-xs"
                    >
                      {noise}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Common Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Volume2 className="h-5 w-5 text-blue-600" />
              <span>Common Controls</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Duration</label>
                  <span className="text-sm text-muted-foreground">{duration}s</span>
                </div>
                <Slider
                  value={[duration]}
                  onValueChange={([value]) => setDuration(value)}
                  min={1}
                  max={30}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>1s</span>
                  <span>30s</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Volume</label>
                  <span className="text-sm text-muted-foreground">{Math.round(volume * 100)}%</span>
                </div>
                <Slider
                  value={[volume]}
                  onValueChange={([value]) => updateVolume(value)}
                  min={0}
                  max={1}
                  step={0.01}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0%</span>
                  <span>100%</span>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                size="lg"
                onClick={toggleAudio}
                className="flex-1"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4 mr-2" />
                    Stop
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Play
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={exportAudio}
                disabled={isExporting}
              >
                {isExporting ? (
                  <>
                    <Activity className="h-4 w-4 mr-2" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Export WAV
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Ad Space */}
        <AdSlot size="medium" placeholder="Advertisement Space" />

        {/* Usage Guide */}
        <Card>
          <CardHeader>
            <CardTitle>Usage Guide</CardTitle>
            <CardDescription>
              How to use the tone generator effectively
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Tone Generator</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Generate pure tones at specific frequencies</li>
                    <li>• Test speaker/headphone frequency response</li>
                    <li>• Calibrate audio equipment</li>
                    <li>• Test hearing at specific frequencies</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Sweep Generator</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Generate frequency sweeps</li>
                    <li>• Test full frequency range</li>
                    <li>• Identify frequency response issues</li>
                    <li>• Test audio equipment performance</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Noise Generator</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Generate various noise types</li>
                    <li>• Test audio equipment with noise</li>
                    <li>• Mask background sounds</li>
                    <li>• Test noise reduction systems</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
          </Button>
          <Button asChild>
            <Link href="/tuner">
              Next: Chromatic Tuner
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
