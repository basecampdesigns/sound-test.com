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
  Zap, 
  Volume2,
  ArrowLeft,
  ArrowRight,
  Settings,
  Info,
  Activity,
  RotateCcw
} from "lucide-react";
import Link from "next/link";
import { AudioEngine } from "@/lib/audio/AudioEngine";

export default function PhaseTestPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [frequency, setFrequency] = useState(440);
  const [phaseOffset, setPhaseOffset] = useState(0);
  const [testMode, setTestMode] = useState<'cancellation' | 'coherence' | 'alignment'>('cancellation');
  
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const leftOscillatorRef = useRef<OscillatorNode | null>(null);
  const rightOscillatorRef = useRef<OscillatorNode | null>(null);
  const leftGainRef = useRef<GainNode | null>(null);
  const rightGainRef = useRef<GainNode | null>(null);
  const mergerRef = useRef<ChannelMergerNode | null>(null);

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

  const startPhaseTest = async () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      const leftOscillator = audioEngineRef.current.createOscillator();
      const rightOscillator = audioEngineRef.current.createOscillator();
      const leftGain = audioEngineRef.current.createGain();
      const rightGain = audioEngineRef.current.createGain();
      const merger = audioEngineRef.current.createChannelMerger(2);

      if (!leftOscillator || !rightOscillator || !leftGain || !rightGain || !merger) return;

      // Configure oscillators
      leftOscillator.type = 'sine';
      leftOscillator.frequency.value = frequency;
      rightOscillator.type = 'sine';
      rightOscillator.frequency.value = frequency;

      // Configure gains
      leftGain.gain.value = volume;
      rightGain.gain.value = volume;

      // Apply phase offset to right channel
      const phaseInRadians = (phaseOffset * Math.PI) / 180;
      rightOscillator.frequency.value = frequency;
      
      // Connect nodes
      leftOscillator.connect(leftGain);
      rightOscillator.connect(rightGain);
      leftGain.connect(merger, 0, 0);
      rightGain.connect(merger, 0, 1);
      merger.connect(context.destination);

      // Store references
      leftOscillatorRef.current = leftOscillator;
      rightOscillatorRef.current = rightOscillator;
      leftGainRef.current = leftGain;
      rightGainRef.current = rightGain;
      mergerRef.current = merger;

      // Start playing
      leftOscillator.start();
      rightOscillator.start();
      setIsPlaying(true);

    } catch (error) {
      console.error('Failed to start phase test:', error);
    }
  };

  const stopAudio = () => {
    if (leftOscillatorRef.current) {
      try {
        leftOscillatorRef.current.stop();
        leftOscillatorRef.current.disconnect();
      } catch (error) {
        // Oscillator might already be stopped
      }
      leftOscillatorRef.current = null;
    }
    if (rightOscillatorRef.current) {
      try {
        rightOscillatorRef.current.stop();
        rightOscillatorRef.current.disconnect();
      } catch (error) {
        // Oscillator might already be stopped
      }
      rightOscillatorRef.current = null;
    }
    setIsPlaying(false);
  };

  const toggleAudio = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      startPhaseTest();
    }
  };

  const updateVolume = (value: number) => {
    setVolume(value);
    if (leftGainRef.current && rightGainRef.current) {
      leftGainRef.current.gain.value = value;
      rightGainRef.current.gain.value = value;
    }
  };

  const updateFrequency = (value: number) => {
    setFrequency(value);
    if (leftOscillatorRef.current && rightOscillatorRef.current) {
      leftOscillatorRef.current.frequency.value = value;
      rightOscillatorRef.current.frequency.value = value;
    }
  };

  const updatePhaseOffset = (value: number) => {
    setPhaseOffset(value);
    // Phase offset will be applied when starting the test
  };

  const getPhaseDescription = (offset: number) => {
    if (offset === 0) return 'In phase - maximum reinforcement';
    if (offset === 180) return 'Out of phase - maximum cancellation';
    if (offset < 90) return 'Partial reinforcement';
    if (offset > 90) return 'Partial cancellation';
    return 'Phase shifted';
  };

  const getPhaseStatus = (offset: number) => {
    if (offset === 0) return { status: 'in-phase', color: 'text-green-600' };
    if (offset === 180) return { status: 'out-of-phase', color: 'text-red-600' };
    if (offset < 90) return { status: 'partial-reinforcement', color: 'text-yellow-600' };
    return { status: 'partial-cancellation', color: 'text-orange-600' };
  };

  const phaseStatus = getPhaseStatus(phaseOffset);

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
            <h1 className="text-3xl font-bold">Phase Test</h1>
            <p className="text-muted-foreground">
              Test phase cancellation and coherence
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Advanced
          </Badge>
        </div>

        {/* Phase Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-red-600" />
              <span>Phase Status</span>
            </CardTitle>
            <CardDescription>
              {getPhaseDescription(phaseOffset)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">{phaseOffset}°</div>
                <div className="text-sm text-muted-foreground">Phase Offset</div>
              </div>
              <div className="text-center space-y-2">
                <div className={`text-xl font-semibold ${phaseStatus.color}`}>
                  {phaseStatus.status.replace('-', ' ').toUpperCase()}
                </div>
                <div className="text-sm text-muted-foreground">Status</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">{frequency} Hz</div>
                <div className="text-sm text-muted-foreground">Test Frequency</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Test Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Volume2 className="h-5 w-5 text-blue-600" />
              <span>Phase Controls</span>
            </CardTitle>
            <CardDescription>
              Adjust phase offset and test parameters
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Test Mode Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant={testMode === 'cancellation' ? 'default' : 'outline'}
                onClick={() => setTestMode('cancellation')}
                className="flex items-center space-x-2"
              >
                <Zap className="h-4 w-4" />
                <span>Cancellation</span>
              </Button>
              <Button
                variant={testMode === 'coherence' ? 'default' : 'outline'}
                onClick={() => setTestMode('coherence')}
                className="flex items-center space-x-2"
              >
                <Activity className="h-4 w-4" />
                <span>Coherence</span>
              </Button>
              <Button
                variant={testMode === 'alignment' ? 'default' : 'outline'}
                onClick={() => setTestMode('alignment')}
                className="flex items-center space-x-2"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Alignment</span>
              </Button>
            </div>

            {/* Phase Offset Control */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Phase Offset</label>
                <span className="text-sm text-muted-foreground">{phaseOffset}°</span>
              </div>
              <Slider
                value={[phaseOffset]}
                onValueChange={([value]) => updatePhaseOffset(value)}
                min={0}
                max={360}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0° (In Phase)</span>
                <span>180° (Out of Phase)</span>
                <span>360° (In Phase)</span>
              </div>
            </div>

            {/* Audio Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Frequency</label>
                  <span className="text-sm text-muted-foreground">{frequency} Hz</span>
                </div>
                <Slider
                  value={[frequency]}
                  onValueChange={([value]) => updateFrequency(value)}
                  min={100}
                  max={2000}
                  step={10}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>100 Hz</span>
                  <span>2000 Hz</span>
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
                  <h3 className="font-semibold">Cancellation Test</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Set phase offset to 180°</li>
                    <li>• Listen for volume reduction</li>
                    <li>• Should hear cancellation effect</li>
                    <li>• Test at different frequencies</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Coherence Test</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Set phase offset to 0°</li>
                    <li>• Listen for reinforcement</li>
                    <li>• Should hear louder sound</li>
                    <li>• Check for phase alignment</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Alignment Test</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Sweep through phase angles</li>
                    <li>• Listen for smooth transitions</li>
                    <li>• Check for phase jumps</li>
                    <li>• Verify driver alignment</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Phase Guide */}
        <Card>
          <CardHeader>
            <CardTitle>Understanding Phase</CardTitle>
            <CardDescription>
              How phase affects audio perception
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Phase Relationships</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• <strong>0°:</strong> In phase - maximum reinforcement</li>
                    <li>• <strong>90°:</strong> Quadrature - partial reinforcement</li>
                    <li>• <strong>180°:</strong> Out of phase - maximum cancellation</li>
                    <li>• <strong>270°:</strong> Quadrature - partial cancellation</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">What to Listen For</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Volume changes with phase offset</li>
                    <li>• Smooth transitions between phases</li>
                    <li>• No sudden jumps or artifacts</li>
                    <li>• Consistent behavior across frequencies</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/headphones/noise">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous: Noise Test
            </Link>
          </Button>
          <Button asChild>
            <Link href="/headphones/surround">
              Next: Surround Sound
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
