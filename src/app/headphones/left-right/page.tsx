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
  VolumeX, 
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  Settings,
  Info
} from "lucide-react";
import Link from "next/link";
import { AudioEngine } from "@/lib/audio/AudioEngine";
import { generateSineWave } from "@/lib/audio/utils";

export default function LeftRightTestPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [frequency, setFrequency] = useState(440);
  const [volume, setVolume] = useState(0.5);
  const [panPosition, setPanPosition] = useState(0); // -1 (left) to 1 (right)
  const [currentTest, setCurrentTest] = useState<'left' | 'right' | 'center' | 'pan'>('left');
  
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const pannerRef = useRef<StereoPannerNode | null>(null);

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

  const startAudio = async () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      // Create audio nodes
      const oscillator = audioEngineRef.current.createOscillator();
      const gainNode = audioEngineRef.current.createGain();
      const panner = audioEngineRef.current.createStereoPanner();

      if (!oscillator || !gainNode || !panner) return;

      // Configure oscillator
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;

      // Configure gain
      gainNode.gain.value = volume;

      // Configure panner based on current test
      switch (currentTest) {
        case 'left':
          panner.pan.value = -1;
          break;
        case 'right':
          panner.pan.value = 1;
          break;
        case 'center':
          panner.pan.value = 0;
          break;
        case 'pan':
          panner.pan.value = panPosition;
          break;
      }

      // Connect nodes
      oscillator.connect(gainNode);
      gainNode.connect(panner);
      panner.connect(context.destination);

      // Store references
      oscillatorRef.current = oscillator;
      gainNodeRef.current = gainNode;
      pannerRef.current = panner;

      // Start playing
      oscillator.start();
      setIsPlaying(true);
    } catch (error) {
      console.error('Failed to start audio:', error);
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
    setIsPlaying(false);
  };

  const toggleAudio = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      startAudio();
    }
  };

  const updatePanPosition = (value: number) => {
    setPanPosition(value);
    if (pannerRef.current && currentTest === 'pan') {
      pannerRef.current.pan.value = value;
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
    if (oscillatorRef.current) {
      oscillatorRef.current.frequency.value = value;
    }
  };

  const testDescriptions = {
    left: "Left channel only - you should hear sound only in your left ear",
    right: "Right channel only - you should hear sound only in your right ear", 
    center: "Both channels - sound should appear centered between your ears",
    pan: "Panning test - sound moves from left to right as you adjust the slider"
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
            <h1 className="text-3xl font-bold">Left/Right Test</h1>
            <p className="text-muted-foreground">
              Test stereo channel separation and imaging
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Easy
          </Badge>
        </div>

        {/* Test Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Volume2 className="h-5 w-5 text-blue-600" />
              <span>Test Controls</span>
            </CardTitle>
            <CardDescription>
              {testDescriptions[currentTest]}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Test Selection */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button
                variant={currentTest === 'left' ? 'default' : 'outline'}
                onClick={() => setCurrentTest('left')}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Left</span>
              </Button>
              <Button
                variant={currentTest === 'right' ? 'default' : 'outline'}
                onClick={() => setCurrentTest('right')}
                className="flex items-center space-x-2"
              >
                <ArrowRight className="h-4 w-4" />
                <span>Right</span>
              </Button>
              <Button
                variant={currentTest === 'center' ? 'default' : 'outline'}
                onClick={() => setCurrentTest('center')}
                className="flex items-center space-x-2"
              >
                <Volume2 className="h-4 w-4" />
                <span>Center</span>
              </Button>
              <Button
                variant={currentTest === 'pan' ? 'default' : 'outline'}
                onClick={() => setCurrentTest('pan')}
                className="flex items-center space-x-2"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Pan</span>
              </Button>
            </div>

            {/* Pan Control (only for pan test) */}
            {currentTest === 'pan' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Pan Position</label>
                  <span className="text-sm text-muted-foreground">
                    {panPosition > 0 ? `Right ${Math.round(panPosition * 100)}%` : 
                     panPosition < 0 ? `Left ${Math.round(Math.abs(panPosition) * 100)}%` : 
                     'Center'}
                  </span>
                </div>
                <Slider
                  value={[panPosition]}
                  onValueChange={([value]) => updatePanPosition(value)}
                  min={-1}
                  max={1}
                  step={0.1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Left</span>
                  <span>Center</span>
                  <span>Right</span>
                </div>
              </div>
            )}

            {/* Audio Controls */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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

              <div className="flex items-center justify-center">
                <Button
                  size="lg"
                  onClick={toggleAudio}
                  className="w-full"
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold">What to Listen For</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• <strong>Left Test:</strong> Sound should only come from your left ear</li>
                  <li>• <strong>Right Test:</strong> Sound should only come from your right ear</li>
                  <li>• <strong>Center Test:</strong> Sound should appear centered between your ears</li>
                  <li>• <strong>Pan Test:</strong> Sound should smoothly move from left to right</li>
                </ul>
              </div>
              <div className="space-y-4">
                <h3 className="font-semibold">Common Issues</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• <strong>Channel Imbalance:</strong> One side louder than the other</li>
                  <li>• <strong>No Separation:</strong> Both channels playing in both ears</li>
                  <li>• <strong>Phase Issues:</strong> Sound appears to come from outside your head</li>
                  <li>• <strong>Distortion:</strong> Crackling or distorted sound</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Troubleshooting */}
        <Card>
          <CardHeader>
            <CardTitle>Troubleshooting</CardTitle>
            <CardDescription>
              If you're experiencing issues with the test
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">No Sound</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Check headphone connection</li>
                    <li>• Verify volume levels</li>
                    <li>• Try different audio output</li>
                    <li>• Check browser audio permissions</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Poor Separation</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Check headphone wiring</li>
                    <li>• Test with different headphones</li>
                    <li>• Verify audio driver settings</li>
                    <li>• Check for audio enhancements</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/headphones">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Tests
            </Link>
          </Button>
          <Button asChild>
            <Link href="/headphones/balance">
              Next: Balance Test
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
