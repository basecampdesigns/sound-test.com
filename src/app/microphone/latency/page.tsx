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
  Clock, 
  Volume2,
  ArrowLeft,
  ArrowRight,
  Settings,
  Info,
  Zap,
  Activity,
  CheckCircle,
  AlertTriangle
} from "lucide-react";
import Link from "next/link";
import { LatencyEstimator } from "@/lib/audio/LatencyEstimator";
import { AudioEngine } from "@/lib/audio/AudioEngine";

export default function LatencyTestPage() {
  const [isActive, setIsActive] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [frequency, setFrequency] = useState(440);
  const [testMode, setTestMode] = useState<'tap' | 'clap' | 'tone'>('tap');
  const [latency, setLatency] = useState<number | null>(null);
  const [measurements, setMeasurements] = useState<number[]>([]);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [tapTimes, setTapTimes] = useState<number[]>([]);
  const [lastTapTime, setLastTapTime] = useState<number | null>(null);
  
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const latencyEstimatorRef = useRef<LatencyEstimator | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    const initializeAudio = async () => {
      try {
        const engine = AudioEngine.getInstance();
        await engine.initialize();
        audioEngineRef.current = engine;
        latencyEstimatorRef.current = new LatencyEstimator(engine);
      } catch (error) {
        console.error('Failed to initialize audio:', error);
      }
    };

    initializeAudio();

    return () => {
      stopAudio();
    };
  }, []);

  const startLatencyTest = async () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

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

    } catch (error) {
      console.error('Failed to start latency test:', error);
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
    setIsActive(false);
  };

  const toggleTest = () => {
    if (isActive) {
      stopAudio();
    } else {
      startLatencyTest();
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

  const measureLatency = async () => {
    if (!latencyEstimatorRef.current) return;

    setIsMeasuring(true);
    try {
      const measurement = await latencyEstimatorRef.current.measureLatencyClick();
      if (measurement) {
        const totalLatency = measurement.totalLatency / 1000; // Convert to seconds
        setLatency(totalLatency);
        setMeasurements(prev => [...prev, totalLatency]);
      }
    } catch (error) {
      console.error('Failed to measure latency:', error);
    } finally {
      setIsMeasuring(false);
    }
  };

  const handleTap = () => {
    const currentTime = Date.now();
    setLastTapTime(currentTime);
    
    if (tapTimes.length === 0) {
      setTapTimes([currentTime]);
      startTimeRef.current = currentTime;
    } else {
      const newTapTimes = [...tapTimes, currentTime];
      setTapTimes(newTapTimes);
      
      // Calculate latency based on tap intervals
      if (newTapTimes.length >= 2) {
        const intervals = [];
        for (let i = 1; i < newTapTimes.length; i++) {
          intervals.push(newTapTimes[i] - newTapTimes[i - 1]);
        }
        
        // Estimate latency (simplified calculation)
        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        const estimatedLatency = avgInterval / 1000; // Convert to seconds
        
        if (estimatedLatency > 0 && estimatedLatency < 1) { // Reasonable latency range
          setLatency(estimatedLatency);
          setMeasurements(prev => [...prev, estimatedLatency]);
        }
      }
    }
  };

  const resetMeasurements = () => {
    setLatency(null);
    setMeasurements([]);
    setTapTimes([]);
    setLastTapTime(null);
  };

  const getLatencyStatus = (latency: number | null) => {
    if (latency === null) return { status: "Not Measured", color: "text-gray-600", icon: Clock };
    if (latency < 0.01) return { status: "Excellent", color: "text-green-600", icon: CheckCircle };
    if (latency < 0.05) return { status: "Good", color: "text-green-600", icon: CheckCircle };
    if (latency < 0.1) return { status: "Acceptable", color: "text-yellow-600", icon: AlertTriangle };
    return { status: "High", color: "text-red-600", icon: AlertTriangle };
  };

  const latencyStatus = getLatencyStatus(latency);
  const StatusIcon = latencyStatus.icon;

  const averageLatency = measurements.length > 0 
    ? measurements.reduce((a, b) => a + b, 0) / measurements.length 
    : null;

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
            <h1 className="text-3xl font-bold">Latency Test</h1>
            <p className="text-muted-foreground">
              Measure audio input/output latency
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Medium
          </Badge>
        </div>

        {/* Latency Display */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <StatusIcon className={`h-5 w-5 ${latencyStatus.color}`} />
              <span>Latency Measurement</span>
            </CardTitle>
            <CardDescription>
              Current latency measurement and status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center space-y-2">
                <div className={`text-3xl font-bold ${latencyStatus.color}`}>
                  {latency ? `${(latency * 1000).toFixed(1)}ms` : 'N/A'}
                </div>
                <div className="text-sm text-muted-foreground">Current Latency</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-3xl font-bold">
                  {averageLatency ? `${(averageLatency * 1000).toFixed(1)}ms` : 'N/A'}
                </div>
                <div className="text-sm text-muted-foreground">Average Latency</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-3xl font-bold">
                  {measurements.length}
                </div>
                <div className="text-sm text-muted-foreground">Measurements</div>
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
              Configure latency test parameters
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Test Mode Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant={testMode === 'tap' ? 'default' : 'outline'}
                onClick={() => setTestMode('tap')}
                className="flex items-center space-x-2"
              >
                <Activity className="h-4 w-4" />
                <span>Tap Test</span>
              </Button>
              <Button
                variant={testMode === 'clap' ? 'default' : 'outline'}
                onClick={() => setTestMode('clap')}
                className="flex items-center space-x-2"
              >
                <Zap className="h-4 w-4" />
                <span>Clap Test</span>
              </Button>
              <Button
                variant={testMode === 'tone' ? 'default' : 'outline'}
                onClick={() => setTestMode('tone')}
                className="flex items-center space-x-2"
              >
                <Volume2 className="h-4 w-4" />
                <span>Tone Test</span>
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

            {/* Control Buttons */}
            <div className="flex gap-4">
              <Button
                size="lg"
                onClick={toggleTest}
                className="flex-1"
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
              <Button
                variant="outline"
                onClick={measureLatency}
                disabled={isMeasuring}
              >
                {isMeasuring ? (
                  <>
                    <Clock className="h-4 w-4 mr-2" />
                    Measuring...
                  </>
                ) : (
                  <>
                    <Activity className="h-4 w-4 mr-2" />
                    Measure
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={resetMeasurements}
              >
                Reset
              </Button>
            </div>

            {/* Tap Test Instructions */}
            {testMode === 'tap' && (
              <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                <h3 className="font-semibold mb-2">Tap Test Instructions</h3>
                <p className="text-sm text-muted-foreground">
                  Click the "Measure" button and then tap your spacebar or click rapidly. 
                  The system will measure the time between your taps to estimate latency.
                </p>
              </div>
            )}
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
                  <h3 className="font-semibold">Tap Test</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Tap spacebar or click rapidly</li>
                    <li>• System measures tap intervals</li>
                    <li>• Good for quick testing</li>
                    <li>• Requires consistent tapping</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Clap Test</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Clap your hands</li>
                    <li>• Listen for echo/delay</li>
                    <li>• Good for acoustic testing</li>
                    <li>• Requires quiet environment</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Tone Test</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Automated tone generation</li>
                    <li>• Precise timing measurement</li>
                    <li>• Most accurate method</li>
                    <li>• Requires microphone access</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Latency Guide */}
        <Card>
          <CardHeader>
            <CardTitle>Understanding Latency</CardTitle>
            <CardDescription>
              What different latency values mean for audio performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Latency Ranges</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• <strong>&lt;10ms:</strong> Excellent - Professional audio</li>
                    <li>• <strong>10-50ms:</strong> Good - Real-time applications</li>
                    <li>• <strong>50-100ms:</strong> Acceptable - General use</li>
                    <li>• <strong>&gt;100ms:</strong> High - Noticeable delay</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Factors Affecting Latency</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Audio driver quality</li>
                    <li>• Buffer size settings</li>
                    <li>• System performance</li>
                    <li>• USB vs. built-in audio</li>
                    <li>• Audio interface quality</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/microphone/loopback">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous: Loopback Test
            </Link>
          </Button>
          <Button asChild>
            <Link href="/microphone/recorder">
              Next: Recorder Preview
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
