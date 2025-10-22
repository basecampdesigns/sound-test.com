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
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  Settings,
  Info,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import Link from "next/link";
import { AudioEngine } from "@/lib/audio/AudioEngine";

export default function BalanceTestPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [frequency, setFrequency] = useState(440);
  const [volume, setVolume] = useState(0.5);
  const [leftBalance, setLeftBalance] = useState(0.5);
  const [rightBalance, setRightBalance] = useState(0.5);
  const [testMode, setTestMode] = useState<'adjust' | 'compare' | 'calibrate'>('adjust');
  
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

  const startAudio = async () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      // Create audio nodes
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
      leftGain.gain.value = volume * leftBalance;
      rightGain.gain.value = volume * rightBalance;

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
      console.error('Failed to start audio:', error);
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
      startAudio();
    }
  };

  const updateLeftBalance = (value: number) => {
    setLeftBalance(value);
    if (leftGainRef.current) {
      leftGainRef.current.gain.value = volume * value;
    }
  };

  const updateRightBalance = (value: number) => {
    setRightBalance(value);
    if (rightGainRef.current) {
      rightGainRef.current.gain.value = volume * value;
    }
  };

  const updateVolume = (value: number) => {
    setVolume(value);
    if (leftGainRef.current && rightGainRef.current) {
      leftGainRef.current.gain.value = value * leftBalance;
      rightGainRef.current.gain.value = value * rightBalance;
    }
  };

  const updateFrequency = (value: number) => {
    setFrequency(value);
    if (leftOscillatorRef.current && rightOscillatorRef.current) {
      leftOscillatorRef.current.frequency.value = value;
      rightOscillatorRef.current.frequency.value = value;
    }
  };

  const resetBalance = () => {
    setLeftBalance(0.5);
    setRightBalance(0.5);
    if (leftGainRef.current && rightGainRef.current) {
      leftGainRef.current.gain.value = volume * 0.5;
      rightGainRef.current.gain.value = volume * 0.5;
    }
  };

  const getBalanceStatus = () => {
    const difference = Math.abs(leftBalance - rightBalance);
    if (difference < 0.05) {
      return { status: 'balanced', icon: CheckCircle, color: 'text-green-600' };
    } else if (difference < 0.15) {
      return { status: 'slight-imbalance', icon: AlertCircle, color: 'text-yellow-600' };
    } else {
      return { status: 'imbalanced', icon: AlertCircle, color: 'text-red-600' };
    }
  };

  const balanceStatus = getBalanceStatus();
  const StatusIcon = balanceStatus.icon;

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
            <h1 className="text-3xl font-bold">Balance Test</h1>
            <p className="text-muted-foreground">
              Test and adjust left/right channel balance
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Easy
          </Badge>
        </div>

        {/* Balance Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <StatusIcon className={`h-5 w-5 ${balanceStatus.color}`} />
              <span>Balance Status</span>
            </CardTitle>
            <CardDescription>
              Current left/right balance analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">{Math.round(leftBalance * 100)}%</div>
                <div className="text-sm text-muted-foreground">Left Channel</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">{Math.round(rightBalance * 100)}%</div>
                <div className="text-sm text-muted-foreground">Right Channel</div>
              </div>
              <div className="text-center space-y-2">
                <div className={`text-2xl font-bold ${balanceStatus.color}`}>
                  {Math.round(Math.abs(leftBalance - rightBalance) * 100)}%
                </div>
                <div className="text-sm text-muted-foreground">Difference</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Test Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Volume2 className="h-5 w-5 text-blue-600" />
              <span>Balance Controls</span>
            </CardTitle>
            <CardDescription>
              Adjust the balance between left and right channels
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Test Mode Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant={testMode === 'adjust' ? 'default' : 'outline'}
                onClick={() => setTestMode('adjust')}
                className="flex items-center space-x-2"
              >
                <Settings className="h-4 w-4" />
                <span>Adjust</span>
              </Button>
              <Button
                variant={testMode === 'compare' ? 'default' : 'outline'}
                onClick={() => setTestMode('compare')}
                className="flex items-center space-x-2"
              >
                <Volume2 className="h-4 w-4" />
                <span>Compare</span>
              </Button>
              <Button
                variant={testMode === 'calibrate' ? 'default' : 'outline'}
                onClick={() => setTestMode('calibrate')}
                className="flex items-center space-x-2"
              >
                <CheckCircle className="h-4 w-4" />
                <span>Calibrate</span>
              </Button>
            </div>

            {/* Balance Sliders */}
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Left Channel</label>
                  <span className="text-sm text-muted-foreground">{Math.round(leftBalance * 100)}%</span>
                </div>
                <Slider
                  value={[leftBalance]}
                  onValueChange={([value]) => updateLeftBalance(value)}
                  min={0}
                  max={1}
                  step={0.01}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Right Channel</label>
                  <span className="text-sm text-muted-foreground">{Math.round(rightBalance * 100)}%</span>
                </div>
                <Slider
                  value={[rightBalance]}
                  onValueChange={([value]) => updateRightBalance(value)}
                  min={0}
                  max={1}
                  step={0.01}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
            </div>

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

              <div className="flex flex-col gap-2">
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
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetBalance}
                  className="w-full"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset Balance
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
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold">Adjust Mode</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Manually adjust left/right balance</li>
                    <li>• Listen for centered sound</li>
                    <li>• Fine-tune until balanced</li>
                    <li>• Note the difference percentage</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Compare Mode</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Switch between left and right</li>
                    <li>• Compare volume levels</li>
                    <li>• Identify which side is louder</li>
                    <li>• Adjust accordingly</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Calibrate Mode</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Set both channels to 50%</li>
                    <li>• Listen for perfect center</li>
                    <li>• Make small adjustments</li>
                    <li>• Achieve &lt;5% difference</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Troubleshooting */}
        <Card>
          <CardHeader>
            <CardTitle>Troubleshooting Balance Issues</CardTitle>
            <CardDescription>
              Common balance problems and solutions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Channel Imbalance</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Check headphone wiring</li>
                    <li>• Test with different headphones</li>
                    <li>• Verify audio driver settings</li>
                    <li>• Check for audio enhancements</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Poor Center Image</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Ensure proper headphone fit</li>
                    <li>• Check for ear canal differences</li>
                    <li>• Test at different frequencies</li>
                    <li>• Verify headphone specifications</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/headphones/left-right">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous: Left/Right Test
            </Link>
          </Button>
          <Button asChild>
            <Link href="/headphones/frequency">
              Next: Frequency Response
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
