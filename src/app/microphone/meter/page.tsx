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
  Mic,
  ArrowLeft,
  ArrowRight,
  Settings,
  Info,
  Activity,
  Zap,
  AlertTriangle
} from "lucide-react";
import Link from "next/link";
import { useMediaStream } from "@/hooks/useMediaStream";
import { AnalyserVisualizer } from "@/lib/audio/AnalyserVisualizer";

export default function LevelMeterPage() {
  const [isActive, setIsActive] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [peakLevel, setPeakLevel] = useState(0);
  const [rmsLevel, setRmsLevel] = useState(0);
  const [sensitivity, setSensitivity] = useState(1);
  const [meterType, setMeterType] = useState<'peak' | 'rms' | 'both'>('both');
  const [warningThreshold, setWarningThreshold] = useState(0.8);
  const [clippingThreshold, setClippingThreshold] = useState(0.95);
  
  const peakLevelRef = useRef(0);
  const rmsLevelRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);

  const { stream, isActive: streamActive, isLoading, error, startStream, stopStream, analyserNode } = useMediaStream({
    autoStart: false,
    onAudioLevel: (level) => {
      const adjustedLevel = level * sensitivity;
      setAudioLevel(adjustedLevel);
      
      // Update peak level
      if (adjustedLevel > peakLevelRef.current) {
        peakLevelRef.current = adjustedLevel;
        setPeakLevel(adjustedLevel);
      }
      
      // Update RMS level (simple moving average)
      rmsLevelRef.current = rmsLevelRef.current * 0.9 + adjustedLevel * 0.1;
      setRmsLevel(rmsLevelRef.current);
    },
  });

  const toggleMeter = () => {
    if (isActive) {
      stopStream();
      setIsActive(false);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    } else {
      startStream();
      setIsActive(true);
    }
  };

  const resetPeak = () => {
    peakLevelRef.current = 0;
    setPeakLevel(0);
  };

  const getLevelColor = (level: number) => {
    if (level >= clippingThreshold) return "text-red-600";
    if (level >= warningThreshold) return "text-yellow-600";
    return "text-green-600";
  };

  const getLevelStatus = (level: number) => {
    if (level >= clippingThreshold) return { status: "Clipping", color: "text-red-600", icon: AlertTriangle };
    if (level >= warningThreshold) return { status: "High", color: "text-yellow-600", icon: AlertTriangle };
    if (level > 0.1) return { status: "Good", color: "text-green-600", icon: Volume2 };
    return { status: "Low", color: "text-gray-600", icon: Mic };
  };

  const levelStatus = getLevelStatus(audioLevel);
  const StatusIcon = levelStatus.icon;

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
            <h1 className="text-3xl font-bold">Level Meter</h1>
            <p className="text-muted-foreground">
              Real-time microphone level monitoring and analysis
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Easy
          </Badge>
        </div>

        {/* Level Display */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <StatusIcon className={`h-5 w-5 ${levelStatus.color}`} />
              <span>Audio Levels</span>
            </CardTitle>
            <CardDescription>
              Current microphone input levels
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center space-y-2">
                <div className={`text-3xl font-bold ${getLevelColor(audioLevel)}`}>
                  {Math.round(audioLevel * 100)}%
                </div>
                <div className="text-sm text-muted-foreground">Current Level</div>
              </div>
              <div className="text-center space-y-2">
                <div className={`text-3xl font-bold ${getLevelColor(peakLevel)}`}>
                  {Math.round(peakLevel * 100)}%
                </div>
                <div className="text-sm text-muted-foreground">Peak Level</div>
              </div>
              <div className="text-center space-y-2">
                <div className={`text-3xl font-bold ${getLevelColor(rmsLevel)}`}>
                  {Math.round(rmsLevel * 100)}%
                </div>
                <div className="text-sm text-muted-foreground">RMS Level</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Visual Level Meter */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-blue-600" />
              <span>Visual Meter</span>
            </CardTitle>
            <CardDescription>
              Real-time audio level visualization
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Level Bar */}
              <div className="relative">
                <div className="h-8 bg-muted rounded-lg overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-100 ${getLevelColor(audioLevel).replace('text-', 'bg-')}`}
                    style={{ width: `${Math.min(audioLevel * 100, 100)}%` }}
                  />
                </div>
                <div className="absolute top-0 left-0 w-full h-full flex items-center justify-between px-2 text-xs text-muted-foreground">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>

              {/* Threshold Indicators */}
              <div className="flex justify-between text-xs text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                  <span>Warning ({Math.round(warningThreshold * 100)}%)</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-red-500 rounded"></div>
                  <span>Clipping ({Math.round(clippingThreshold * 100)}%)</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Audio Visualizer */}
        {analyserNode && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-purple-600" />
                <span>Audio Visualizer</span>
              </CardTitle>
              <CardDescription>
                Real-time frequency analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AnalyserVisualizer 
                analyser={analyserNode}
                type="frequency"
                width={400}
                height={200}
              />
            </CardContent>
          </Card>
        )}

        {/* Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5 text-blue-600" />
              <span>Meter Controls</span>
            </CardTitle>
            <CardDescription>
              Adjust meter settings and thresholds
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Meter Type Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant={meterType === 'peak' ? 'default' : 'outline'}
                onClick={() => setMeterType('peak')}
                className="flex items-center space-x-2"
              >
                <Activity className="h-4 w-4" />
                <span>Peak</span>
              </Button>
              <Button
                variant={meterType === 'rms' ? 'default' : 'outline'}
                onClick={() => setMeterType('rms')}
                className="flex items-center space-x-2"
              >
                <Volume2 className="h-4 w-4" />
                <span>RMS</span>
              </Button>
              <Button
                variant={meterType === 'both' ? 'default' : 'outline'}
                onClick={() => setMeterType('both')}
                className="flex items-center space-x-2"
              >
                <Mic className="h-4 w-4" />
                <span>Both</span>
              </Button>
            </div>

            {/* Sensitivity Control */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Sensitivity</label>
                <span className="text-sm text-muted-foreground">{sensitivity.toFixed(1)}x</span>
              </div>
              <Slider
                value={[sensitivity]}
                onValueChange={([value]) => setSensitivity(value)}
                min={0.1}
                max={5}
                step={0.1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0.1x</span>
                <span>5.0x</span>
              </div>
            </div>

            {/* Threshold Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Warning Threshold</label>
                  <span className="text-sm text-muted-foreground">{Math.round(warningThreshold * 100)}%</span>
                </div>
                <Slider
                  value={[warningThreshold]}
                  onValueChange={([value]) => setWarningThreshold(value)}
                  min={0.1}
                  max={1}
                  step={0.05}
                  className="w-full"
                />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Clipping Threshold</label>
                  <span className="text-sm text-muted-foreground">{Math.round(clippingThreshold * 100)}%</span>
                </div>
                <Slider
                  value={[clippingThreshold]}
                  onValueChange={([value]) => setClippingThreshold(value)}
                  min={0.1}
                  max={1}
                  step={0.05}
                  className="w-full"
                />
              </div>
            </div>

            {/* Control Buttons */}
            <div className="flex gap-4">
              <Button
                size="lg"
                onClick={toggleMeter}
                className="flex-1"
                disabled={isLoading}
              >
                {isActive ? (
                  <>
                    <Pause className="h-4 w-4 mr-2" />
                    Stop Meter
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Start Meter
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={resetPeak}
                disabled={!isActive}
              >
                Reset Peak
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
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">What to Look For</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Consistent level response</li>
                    <li>• No clipping or distortion</li>
                    <li>• Appropriate sensitivity</li>
                    <li>• Stable readings</li>
                    <li>• Good signal-to-noise ratio</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Common Issues</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Clipping at high levels</li>
                    <li>• Low signal levels</li>
                    <li>• Inconsistent readings</li>
                    <li>• Background noise pickup</li>
                    <li>• Poor frequency response</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/microphone">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Tests
            </Link>
          </Button>
          <Button asChild>
            <Link href="/microphone/loopback">
              Next: Loopback Test
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
