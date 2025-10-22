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
  Volume2,
  ArrowLeft,
  ArrowRight,
  Settings,
  Info,
  Zap,
  Mic,
  AlertTriangle,
  CheckCircle
} from "lucide-react";
import Link from "next/link";
import { useMediaStream } from "@/hooks/useMediaStream";
import { AudioEngine } from "@/lib/audio/AudioEngine";

export default function LoopbackTestPage() {
  const [isActive, setIsActive] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [feedbackThreshold, setFeedbackThreshold] = useState(0.8);
  const [testMode, setTestMode] = useState<'continuous' | 'pulse' | 'sweep'>('continuous');
  const [frequency, setFrequency] = useState(440);
  const [pulseInterval, setPulseInterval] = useState(1000);
  const [feedbackDetected, setFeedbackDetected] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const pulseIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const { stream, isActive: streamActive, isLoading, error, startStream, stopStream, analyserNode } = useMediaStream({
    autoStart: false,
    onAudioLevel: (level) => {
      setAudioLevel(level);
      if (level > feedbackThreshold) {
        setFeedbackDetected(true);
      } else {
        setFeedbackDetected(false);
      }
    },
  });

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

  const startLoopbackTest = async () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      // Start microphone stream
      await startStream();

      // Create test tone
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
      setIsActive(true);

      // Start pulse mode if selected
      if (testMode === 'pulse') {
        startPulseMode();
      }

    } catch (error) {
      console.error('Failed to start loopback test:', error);
    }
  };

  const startPulseMode = () => {
    if (pulseIntervalRef.current) {
      clearInterval(pulseIntervalRef.current);
    }

    pulseIntervalRef.current = setInterval(() => {
      if (gainNodeRef.current) {
        // Toggle gain between 0 and volume
        gainNodeRef.current.gain.value = gainNodeRef.current.gain.value === 0 ? volume : 0;
      }
    }, pulseInterval);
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
    if (pulseIntervalRef.current) {
      clearInterval(pulseIntervalRef.current);
      pulseIntervalRef.current = null;
    }
    stopStream();
    setIsActive(false);
  };

  const toggleLoopback = () => {
    if (isActive) {
      stopAudio();
    } else {
      startLoopbackTest();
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

  const getFeedbackStatus = () => {
    if (feedbackDetected) {
      return { status: "Feedback Detected", color: "text-red-600", icon: AlertTriangle };
    }
    if (audioLevel > feedbackThreshold * 0.8) {
      return { status: "High Level", color: "text-yellow-600", icon: AlertTriangle };
    }
    return { status: "Normal", color: "text-green-600", icon: CheckCircle };
  };

  const feedbackStatus = getFeedbackStatus();
  const StatusIcon = feedbackStatus.icon;

  return (
    <div className="container py-8 max-w-4xl">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/microphone">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Tests
                </Link>
              </Button>
            </div>
            <h1 className="text-3xl font-bold">Loopback Test</h1>
            <p className="text-muted-foreground">
              Test microphone-to-speaker audio loopback
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Easy
          </Badge>
        </div>

        {/* Status Display */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <StatusIcon className={`h-5 w-5 ${feedbackStatus.color}`} />
              <span>Loopback Status</span>
            </CardTitle>
            <CardDescription>
              Current loopback test status and feedback detection
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center space-y-2">
                <div className={`text-2xl font-bold ${feedbackStatus.color}`}>
                  {feedbackStatus.status}
                </div>
                <div className="text-sm text-muted-foreground">Status</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">
                  {Math.round(audioLevel * 100)}%
                </div>
                <div className="text-sm text-muted-foreground">Audio Level</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">
                  {Math.round(feedbackThreshold * 100)}%
                </div>
                <div className="text-sm text-muted-foreground">Feedback Threshold</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Test Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5 text-blue-600" />
              <span>Test Controls</span>
            </CardTitle>
            <CardDescription>
              Configure loopback test parameters
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Test Mode Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant={testMode === 'continuous' ? 'default' : 'outline'}
                onClick={() => setTestMode('continuous')}
                className="flex items-center space-x-2"
              >
                <Activity className="h-4 w-4" />
                <span>Continuous</span>
              </Button>
              <Button
                variant={testMode === 'pulse' ? 'default' : 'outline'}
                onClick={() => setTestMode('pulse')}
                className="flex items-center space-x-2"
              >
                <Zap className="h-4 w-4" />
                <span>Pulse</span>
              </Button>
              <Button
                variant={testMode === 'sweep' ? 'default' : 'outline'}
                onClick={() => setTestMode('sweep')}
                className="flex items-center space-x-2"
              >
                <Volume2 className="h-4 w-4" />
                <span>Sweep</span>
              </Button>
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

            {/* Pulse Interval (for pulse mode) */}
            {testMode === 'pulse' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Pulse Interval</label>
                  <span className="text-sm text-muted-foreground">{pulseInterval}ms</span>
                </div>
                <Slider
                  value={[pulseInterval]}
                  onValueChange={([value]) => setPulseInterval(value)}
                  min={100}
                  max={2000}
                  step={100}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>100ms</span>
                  <span>2000ms</span>
                </div>
              </div>
            )}

            {/* Feedback Threshold */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Feedback Threshold</label>
                <span className="text-sm text-muted-foreground">{Math.round(feedbackThreshold * 100)}%</span>
              </div>
              <Slider
                value={[feedbackThreshold]}
                onValueChange={([value]) => setFeedbackThreshold(value)}
                min={0.1}
                max={1}
                step={0.05}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>10%</span>
                <span>100%</span>
              </div>
            </div>

            {/* Control Button */}
            <div className="flex justify-center">
              <Button
                size="lg"
                onClick={toggleLoopback}
                className="w-full md:w-auto"
                disabled={isLoading}
              >
                {isActive ? (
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

        {/* Error Display */}
        {error && (
          <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20">
            <CardHeader>
              <CardTitle className="text-red-800 dark:text-red-200">Error</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-red-700 dark:text-red-300">{error}</p>
            </CardContent>
          </Card>
        )}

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
                  <h3 className="font-semibold">Continuous Mode</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Continuous test tone</li>
                    <li>• Listen for feedback</li>
                    <li>• Check audio quality</li>
                    <li>• Monitor levels</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Pulse Mode</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Pulsing test tone</li>
                    <li>• Easier to detect feedback</li>
                    <li>• Adjustable pulse rate</li>
                    <li>• Good for testing</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Sweep Mode</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Frequency sweep</li>
                    <li>• Test different frequencies</li>
                    <li>• Find feedback frequencies</li>
                    <li>• Comprehensive testing</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* What to Listen For */}
        <Card>
          <CardHeader>
            <CardTitle>What to Listen For</CardTitle>
            <CardDescription>
              Understanding loopback test results
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Good Results</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Clear, undistorted audio</li>
                    <li>• No feedback or ringing</li>
                    <li>• Consistent levels</li>
                    <li>• Good frequency response</li>
                    <li>• Low latency</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Problem Indicators</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Feedback or ringing</li>
                    <li>• Distorted audio</li>
                    <li>• Inconsistent levels</li>
                    <li>• Poor frequency response</li>
                    <li>• High latency</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/microphone/meter">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous: Level Meter
            </Link>
          </Button>
          <Button asChild>
            <Link href="/microphone/latency">
              Next: Latency Test
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
