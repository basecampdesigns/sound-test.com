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
  Activity, 
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  Settings,
  Info,
  Zap,
  Volume2
} from "lucide-react";
import Link from "next/link";
import { AudioEngine } from "@/lib/audio/AudioEngine";

export default function FrequencyTestPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [testMode, setTestMode] = useState<'sweep' | 'tone' | 'spot'>('sweep');
  const [frequency, setFrequency] = useState(1000);
  const [sweepSpeed, setSweepSpeed] = useState(1);
  const [currentSweepFreq, setCurrentSweepFreq] = useState(20);
  
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const sweepIntervalRef = useRef<NodeJS.Timeout | null>(null);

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

  const startSweep = async () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      const oscillator = audioEngineRef.current.createOscillator();
      const gainNode = audioEngineRef.current.createGain();

      if (!oscillator || !gainNode) return;

      oscillator.type = 'sine';
      oscillator.frequency.value = 20; // Start at 20Hz
      gainNode.gain.value = volume;

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      oscillatorRef.current = oscillator;
      gainNodeRef.current = gainNode;

      oscillator.start();
      setIsPlaying(true);

      // Start frequency sweep
      let currentFreq = 20;
      const maxFreq = 20000;
      const increment = (maxFreq - 20) / (1000 / sweepSpeed); // Adjust based on sweep speed

      sweepIntervalRef.current = setInterval(() => {
        currentFreq += increment;
        if (currentFreq >= maxFreq) {
          currentFreq = 20; // Reset to start
        }
        
        if (oscillatorRef.current) {
          oscillatorRef.current.frequency.value = currentFreq;
        }
        setCurrentSweepFreq(Math.round(currentFreq));
      }, 10);

    } catch (error) {
      console.error('Failed to start sweep:', error);
    }
  };

  const startTone = async () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      const oscillator = audioEngineRef.current.createOscillator();
      const gainNode = audioEngineRef.current.createGain();

      if (!oscillator || !gainNode) return;

      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gainNode.gain.value = volume;

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      oscillatorRef.current = oscillator;
      gainNodeRef.current = gainNode;

      oscillator.start();
      setIsPlaying(true);

    } catch (error) {
      console.error('Failed to start tone:', error);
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
    if (sweepIntervalRef.current) {
      clearInterval(sweepIntervalRef.current);
      sweepIntervalRef.current = null;
    }
    setIsPlaying(false);
  };

  const toggleAudio = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      if (testMode === 'sweep') {
        startSweep();
      } else {
        startTone();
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
    if (oscillatorRef.current && testMode !== 'sweep') {
      oscillatorRef.current.frequency.value = value;
    }
  };

  const getFrequencyRange = (freq: number) => {
    if (freq < 100) return 'Sub-bass';
    if (freq < 250) return 'Bass';
    if (freq < 500) return 'Low-mid';
    if (freq < 2000) return 'Mid';
    if (freq < 4000) return 'High-mid';
    if (freq < 8000) return 'Presence';
    return 'Brilliance';
  };

  const getFrequencyDescription = (freq: number) => {
    const range = getFrequencyRange(freq);
    const descriptions = {
      'Sub-bass': 'Deep bass frequencies, felt more than heard',
      'Bass': 'Fundamental bass frequencies, rhythm and power',
      'Low-mid': 'Lower midrange, warmth and body',
      'Mid': 'Midrange frequencies, vocals and instruments',
      'High-mid': 'Upper midrange, clarity and presence',
      'Presence': 'Presence frequencies, vocal clarity',
      'Brilliance': 'High frequencies, air and sparkle'
    };
    return descriptions[range as keyof typeof descriptions];
  };

  return (
    <div className="container py-8 max-w-4xl">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/headphones">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Tests
                </Link>
              </Button>
            </div>
            <h1 className="text-3xl font-bold">Frequency Response Test</h1>
            <p className="text-muted-foreground">
              Test frequency response across the audio spectrum
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Medium
          </Badge>
        </div>

        {/* Current Frequency Display */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-purple-600" />
              <span>Current Frequency</span>
            </CardTitle>
            <CardDescription>
              {testMode === 'sweep' ? 'Sweeping through frequencies' : 'Fixed frequency tone'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center space-y-2">
                <div className="text-3xl font-bold">
                  {testMode === 'sweep' ? currentSweepFreq : frequency} Hz
                </div>
                <div className="text-sm text-muted-foreground">Frequency</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-xl font-semibold">
                  {getFrequencyRange(testMode === 'sweep' ? currentSweepFreq : frequency)}
                </div>
                <div className="text-sm text-muted-foreground">Range</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-sm text-muted-foreground">
                  {getFrequencyDescription(testMode === 'sweep' ? currentSweepFreq : frequency)}
                </div>
                <div className="text-sm text-muted-foreground">Description</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Test Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Volume2 className="h-5 w-5 text-blue-600" />
              <span>Test Controls</span>
            </CardTitle>
            <CardDescription>
              Choose your testing method and adjust parameters
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Test Mode Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant={testMode === 'sweep' ? 'default' : 'outline'}
                onClick={() => setTestMode('sweep')}
                className="flex items-center space-x-2"
              >
                <Zap className="h-4 w-4" />
                <span>Sweep</span>
              </Button>
              <Button
                variant={testMode === 'tone' ? 'default' : 'outline'}
                onClick={() => setTestMode('tone')}
                className="flex items-center space-x-2"
              >
                <Volume2 className="h-4 w-4" />
                <span>Tone</span>
              </Button>
              <Button
                variant={testMode === 'spot' ? 'default' : 'outline'}
                onClick={() => setTestMode('spot')}
                className="flex items-center space-x-2"
              >
                <Settings className="h-4 w-4" />
                <span>Spot Check</span>
              </Button>
            </div>

            {/* Frequency Controls */}
            {testMode !== 'sweep' && (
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
                  step={10}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>20 Hz</span>
                  <span>1 kHz</span>
                  <span>10 kHz</span>
                  <span>20 kHz</span>
                </div>
              </div>
            )}

            {/* Sweep Speed Control */}
            {testMode === 'sweep' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Sweep Speed</label>
                  <span className="text-sm text-muted-foreground">
                    {sweepSpeed === 0.5 ? 'Slow' : sweepSpeed === 1 ? 'Normal' : 'Fast'}
                  </span>
                </div>
                <Slider
                  value={[sweepSpeed]}
                  onValueChange={([value]) => setSweepSpeed(value)}
                  min={0.5}
                  max={2}
                  step={0.5}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Slow</span>
                  <span>Normal</span>
                  <span>Fast</span>
                </div>
              </div>
            )}

            {/* Volume Control */}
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

            {/* Play/Stop Button */}
            <div className="flex justify-center">
              <Button
                size="lg"
                onClick={toggleAudio}
                className="w-full md:w-auto"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4 mr-2" />
                    Stop Test
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Start Test
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Ad Space */}
        <AdSlot size="medium" placeholder="Advertisement Space" />

        {/* Test Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5 text-blue-600" />
              <span>Test Instructions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold">Sweep Test</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Continuous frequency sweep</li>
                    <li>• Listen for volume changes</li>
                    <li>• Note frequency ranges</li>
                    <li>• Identify peaks and dips</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Tone Test</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Fixed frequency tone</li>
                    <li>• Adjust frequency manually</li>
                    <li>• Test specific ranges</li>
                    <li>• Compare different frequencies</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Spot Check</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Test specific frequencies</li>
                    <li>• Quick frequency jumps</li>
                    <li>• Compare left vs right</li>
                    <li>• Identify problem areas</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Frequency Guide */}
        <Card>
          <CardHeader>
            <CardTitle>Frequency Range Guide</CardTitle>
            <CardDescription>
              Understanding what different frequency ranges represent
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">20-100 Hz</span>
                    <Badge variant="outline">Sub-bass</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Deep bass frequencies, felt more than heard. Provides foundation and power.
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">100-250 Hz</span>
                    <Badge variant="outline">Bass</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Fundamental bass frequencies, rhythm and power. Drums and bass instruments.
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">250-500 Hz</span>
                    <Badge variant="outline">Low-mid</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Lower midrange, warmth and body. Male vocals and lower instruments.
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">500-2000 Hz</span>
                    <Badge variant="outline">Mid</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Midrange frequencies, vocals and instruments. Most important for clarity.
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">2000-4000 Hz</span>
                    <Badge variant="outline">High-mid</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Upper midrange, clarity and presence. Female vocals and instruments.
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">4000-8000 Hz</span>
                    <Badge variant="outline">Presence</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Presence frequencies, vocal clarity. Cymbals and high instruments.
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">8000-20000 Hz</span>
                    <Badge variant="outline">Brilliance</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    High frequencies, air and sparkle. Cymbals, harmonics, and detail.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/headphones/balance">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous: Balance Test
            </Link>
          </Button>
          <Button asChild>
            <Link href="/headphones/noise">
              Next: Noise Test
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
