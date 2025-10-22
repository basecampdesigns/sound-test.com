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
  Headphones, 
  Volume2,
  ArrowLeft,
  ArrowRight,
  Settings,
  Info,
  Zap,
  Activity,
  RotateCcw
} from "lucide-react";
import Link from "next/link";
import { AudioEngine } from "@/lib/audio/AudioEngine";

export default function SurroundTestPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [frequency, setFrequency] = useState(440);
  const [surroundMode, setSurroundMode] = useState<'5.1' | '7.1' | 'spatial'>('5.1');
  const [currentChannel, setCurrentChannel] = useState<'front-left' | 'front-right' | 'center' | 'rear-left' | 'rear-right' | 'lfe'>('front-left');
  const [position, setPosition] = useState(0); // -1 to 1 for spatial positioning
  
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const pannerRef = useRef<PannerNode | null>(null);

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

  const startSurroundTest = async () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      const oscillator = audioEngineRef.current.createOscillator();
      const gainNode = audioEngineRef.current.createGain();
      const panner = audioEngineRef.current.createPanner();

      if (!oscillator || !gainNode || !panner) return;

      // Configure oscillator
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;

      // Configure gain
      gainNode.gain.value = volume;

      // Configure panner based on surround mode and channel
      configurePanner(panner);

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
      console.error('Failed to start surround test:', error);
    }
  };

  const configurePanner = (panner: PannerNode) => {
    if (surroundMode === 'spatial') {
      // Spatial audio positioning
      panner.panningModel = 'HRTF';
      panner.distanceModel = 'exponential';
      panner.refDistance = 1;
      panner.maxDistance = 10;
      panner.rolloffFactor = 1;
      panner.coneInnerAngle = 360;
      panner.coneOuterAngle = 0;
      panner.coneOuterGain = 0;
      
      // Set position based on spatial positioning
      panner.positionX.value = position;
      panner.positionY.value = 0;
      panner.positionZ.value = 0;
    } else {
      // Traditional surround positioning
      panner.panningModel = 'equalpower';
      panner.distanceModel = 'linear';
      panner.refDistance = 1;
      panner.maxDistance = 10;
      panner.rolloffFactor = 1;
      
      // Set position based on channel
      const positions = getChannelPositions();
      panner.positionX.value = positions[currentChannel].x;
      panner.positionY.value = positions[currentChannel].y;
      panner.positionZ.value = positions[currentChannel].z;
    }
  };

  const getChannelPositions = () => {
    const positions = {
      'front-left': { x: -1, y: 0, z: -1 },
      'front-right': { x: 1, y: 0, z: -1 },
      'center': { x: 0, y: 0, z: -1 },
      'rear-left': { x: -1, y: 0, z: 1 },
      'rear-right': { x: 1, y: 0, z: 1 },
      'lfe': { x: 0, y: 0, z: 0 }
    };
    return positions;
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
      startSurroundTest();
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

  const updatePosition = (value: number) => {
    setPosition(value);
    if (pannerRef.current && surroundMode === 'spatial') {
      pannerRef.current.positionX.value = value;
    }
  };

  const getChannelDescription = (channel: string) => {
    const descriptions = {
      'front-left': 'Front left speaker position',
      'front-right': 'Front right speaker position',
      'center': 'Center speaker position',
      'rear-left': 'Rear left speaker position',
      'rear-right': 'Rear right speaker position',
      'lfe': 'Low frequency effects (subwoofer)'
    };
    return descriptions[channel as keyof typeof descriptions];
  };

  const getSurroundDescription = (mode: string) => {
    const descriptions = {
      '5.1': '5.1 surround sound simulation',
      '7.1': '7.1 surround sound simulation',
      'spatial': 'Spatial audio positioning'
    };
    return descriptions[mode as keyof typeof descriptions];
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
            <h1 className="text-3xl font-bold">Surround Sound Test</h1>
            <p className="text-muted-foreground">
              Simulate surround sound experience
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Medium
          </Badge>
        </div>

        {/* Current Test Display */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Headphones className="h-5 w-5 text-indigo-600" />
              <span>Current Test</span>
            </CardTitle>
            <CardDescription>
              {getSurroundDescription(surroundMode)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center space-y-2">
                <div className="text-xl font-bold capitalize">{surroundMode}</div>
                <div className="text-sm text-muted-foreground">Surround Mode</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-xl font-bold capitalize">
                  {surroundMode === 'spatial' ? `${Math.round(position * 100)}%` : currentChannel.replace('-', ' ')}
                </div>
                <div className="text-sm text-muted-foreground">
                  {surroundMode === 'spatial' ? 'Position' : 'Channel'}
                </div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-xl font-bold">{frequency} Hz</div>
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
              <span>Surround Controls</span>
            </CardTitle>
            <CardDescription>
              Choose surround mode and test parameters
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Surround Mode Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant={surroundMode === '5.1' ? 'default' : 'outline'}
                onClick={() => setSurroundMode('5.1')}
                className="flex items-center space-x-2"
              >
                <Headphones className="h-4 w-4" />
                <span>5.1 Surround</span>
              </Button>
              <Button
                variant={surroundMode === '7.1' ? 'default' : 'outline'}
                onClick={() => setSurroundMode('7.1')}
                className="flex items-center space-x-2"
              >
                <Activity className="h-4 w-4" />
                <span>7.1 Surround</span>
              </Button>
              <Button
                variant={surroundMode === 'spatial' ? 'default' : 'outline'}
                onClick={() => setSurroundMode('spatial')}
                className="flex items-center space-x-2"
              >
                <Zap className="h-4 w-4" />
                <span>Spatial Audio</span>
              </Button>
            </div>

            {/* Channel Selection (for 5.1/7.1) */}
            {surroundMode !== 'spatial' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Channel</label>
                  <span className="text-sm text-muted-foreground">
                    {getChannelDescription(currentChannel)}
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {(['front-left', 'front-right', 'center', 'rear-left', 'rear-right', 'lfe'] as const).map((channel) => (
                    <Button
                      key={channel}
                      variant={currentChannel === channel ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setCurrentChannel(channel)}
                      className="text-xs"
                    >
                      {channel.replace('-', ' ')}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Spatial Positioning (for spatial mode) */}
            {surroundMode === 'spatial' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Position</label>
                  <span className="text-sm text-muted-foreground">
                    {position > 0 ? `Right ${Math.round(position * 100)}%` : 
                     position < 0 ? `Left ${Math.round(Math.abs(position) * 100)}%` : 
                     'Center'}
                  </span>
                </div>
                <Slider
                  value={[position]}
                  onValueChange={([value]) => updatePosition(value)}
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
                  <h3 className="font-semibold">5.1 Surround</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Test each channel individually</li>
                    <li>• Listen for proper positioning</li>
                    <li>• Check for channel separation</li>
                    <li>• Verify surround imaging</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">7.1 Surround</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Extended surround experience</li>
                    <li>• Test additional channels</li>
                    <li>• Check for spatial accuracy</li>
                    <li>• Verify channel balance</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Spatial Audio</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Smooth position transitions</li>
                    <li>• Test left-to-right movement</li>
                    <li>• Check for spatial accuracy</li>
                    <li>• Verify 3D positioning</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Surround Guide */}
        <Card>
          <CardHeader>
            <CardTitle>Surround Sound Guide</CardTitle>
            <CardDescription>
              Understanding surround sound channels and positioning
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">5.1 Channel Layout</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• <strong>Front Left/Right:</strong> Main stereo channels</li>
                    <li>• <strong>Center:</strong> Dialogue and center content</li>
                    <li>• <strong>Rear Left/Right:</strong> Surround effects</li>
                    <li>• <strong>LFE:</strong> Low frequency effects (subwoofer)</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">7.1 Channel Layout</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• <strong>Front Left/Right:</strong> Main stereo channels</li>
                    <li>• <strong>Center:</strong> Dialogue and center content</li>
                    <li>• <strong>Side Left/Right:</strong> Side surround channels</li>
                    <li>• <strong>Rear Left/Right:</strong> Rear surround channels</li>
                    <li>• <strong>LFE:</strong> Low frequency effects</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/headphones/phase">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous: Phase Test
            </Link>
          </Button>
          <Button asChild>
            <Link href="/microphone">
              Next: Microphone Tests
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
