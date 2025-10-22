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
  Waves, 
  Volume2,
  ArrowLeft,
  ArrowRight,
  Settings,
  Info,
  Zap,
  Activity
} from "lucide-react";
import Link from "next/link";
import { AudioEngine } from "@/lib/audio/AudioEngine";

export default function NoiseTestPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [noiseType, setNoiseType] = useState<'pink' | 'white' | 'brown'>('pink');
  const [duration, setDuration] = useState(10);
  const [currentTime, setCurrentTime] = useState(0);
  
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const initializeAudio = async () => {
      try {
        const engine = AudioEngine.getInstance();
        await engine.initialize();
        audioEngineRef.current = engine;
        await generateNoiseBuffer();
      } catch (error) {
        console.error('Failed to initialize audio:', error);
      }
    };

    initializeAudio();

    return () => {
      stopAudio();
    };
  }, [noiseType]);

  const generateNoiseBuffer = async () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      const sampleRate = context.sampleRate;
      const length = sampleRate * duration; // Duration in seconds
      const buffer = context.createBuffer(2, length, sampleRate);

      for (let channel = 0; channel < 2; channel++) {
        const channelData = buffer.getChannelData(channel);
        
        for (let i = 0; i < length; i++) {
          let noise;
          
          switch (noiseType) {
            case 'white':
              // White noise: equal energy per frequency
              noise = (Math.random() * 2 - 1) * 0.1;
              break;
            case 'pink':
              // Pink noise: equal energy per octave (approximation)
              noise = (Math.random() * 2 - 1) * 0.1;
              // Simple pink noise approximation
              if (i > 0) {
                noise = channelData[i - 1] * 0.9 + noise * 0.1;
              }
              break;
            case 'brown':
              // Brown noise: equal energy per octave squared
              noise = (Math.random() * 2 - 1) * 0.1;
              // Simple brown noise approximation
              if (i > 0) {
                noise = channelData[i - 1] * 0.95 + noise * 0.05;
              }
              break;
            default:
              noise = 0;
          }
          
          channelData[i] = noise;
        }
      }

      noiseBufferRef.current = buffer;
    } catch (error) {
      console.error('Failed to generate noise buffer:', error);
    }
  };

  const startNoise = async () => {
    if (!audioEngineRef.current || !noiseBufferRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      const sourceNode = audioEngineRef.current.createBufferSource();
      const gainNode = audioEngineRef.current.createGain();

      if (!sourceNode || !gainNode) return;

      sourceNode.buffer = noiseBufferRef.current;
      sourceNode.loop = true;
      gainNode.gain.value = volume;

      sourceNode.connect(gainNode);
      gainNode.connect(context.destination);

      sourceNodeRef.current = sourceNode;
      gainNodeRef.current = gainNode;

      sourceNode.start();
      setIsPlaying(true);

      // Start timer
      setCurrentTime(0);
      timerRef.current = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = prev + 0.1;
          if (newTime >= duration) {
            stopAudio();
            return 0;
          }
          return newTime;
        });
      }, 100);

    } catch (error) {
      console.error('Failed to start noise:', error);
    }
  };

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
      } catch (error) {
        // Source might already be stopped
      }
      sourceNodeRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const toggleAudio = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      startNoise();
    }
  };

  const updateVolume = (value: number) => {
    setVolume(value);
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = value;
    }
  };

  const updateDuration = (value: number) => {
    setDuration(value);
    generateNoiseBuffer();
  };

  const getNoiseDescription = (type: string) => {
    const descriptions = {
      pink: 'Equal energy per octave, natural sounding',
      white: 'Equal energy per frequency, hissy',
      brown: 'Equal energy per octave squared, rumbly'
    };
    return descriptions[type as keyof typeof descriptions];
  };

  const getNoiseCharacteristics = (type: string) => {
    const characteristics = {
      pink: ['Natural sounding', 'Good for testing', 'Balanced spectrum', 'Common in audio testing'],
      white: ['Hissy sound', 'High frequency emphasis', 'Good for detail testing', 'Can be harsh'],
      brown: ['Rumbly sound', 'Low frequency emphasis', 'Good for bass testing', 'Smooth and warm']
    };
    return characteristics[type as keyof typeof characteristics];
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
            <h1 className="text-3xl font-bold">Noise Test</h1>
            <p className="text-muted-foreground">
              Test driver quality with various noise patterns
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Easy
          </Badge>
        </div>

        {/* Current Test Display */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Waves className="h-5 w-5 text-orange-600" />
              <span>Current Test</span>
            </CardTitle>
            <CardDescription>
              {getNoiseDescription(noiseType)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold capitalize">{noiseType} Noise</div>
                <div className="text-sm text-muted-foreground">Type</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">{duration}s</div>
                <div className="text-sm text-muted-foreground">Duration</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">
                  {isPlaying ? `${currentTime.toFixed(1)}s` : '0.0s'}
                </div>
                <div className="text-sm text-muted-foreground">Elapsed</div>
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
              Choose noise type and adjust test parameters
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Noise Type Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant={noiseType === 'pink' ? 'default' : 'outline'}
                onClick={() => setNoiseType('pink')}
                className="flex items-center space-x-2"
              >
                <Waves className="h-4 w-4" />
                <span>Pink Noise</span>
              </Button>
              <Button
                variant={noiseType === 'white' ? 'default' : 'outline'}
                onClick={() => setNoiseType('white')}
                className="flex items-center space-x-2"
              >
                <Zap className="h-4 w-4" />
                <span>White Noise</span>
              </Button>
              <Button
                variant={noiseType === 'brown' ? 'default' : 'outline'}
                onClick={() => setNoiseType('brown')}
                className="flex items-center space-x-2"
              >
                <Activity className="h-4 w-4" />
                <span>Brown Noise</span>
              </Button>
            </div>

            {/* Duration Control */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Test Duration</label>
                <span className="text-sm text-muted-foreground">{duration} seconds</span>
              </div>
              <Slider
                value={[duration]}
                onValueChange={([value]) => updateDuration(value)}
                min={5}
                max={60}
                step={5}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>5s</span>
                <span>30s</span>
                <span>60s</span>
              </div>
            </div>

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

        {/* Noise Type Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5 text-blue-600" />
              <span>Noise Types</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center space-x-2">
                    <Waves className="h-4 w-4 text-orange-600" />
                    <span>Pink Noise</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Equal energy per octave, natural sounding noise that's commonly used in audio testing.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {getNoiseCharacteristics('pink').map((char, index) => (
                      <li key={index}>• {char}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center space-x-2">
                    <Zap className="h-4 w-4 text-blue-600" />
                    <span>White Noise</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Equal energy per frequency, creating a hissy sound that emphasizes high frequencies.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {getNoiseCharacteristics('white').map((char, index) => (
                      <li key={index}>• {char}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center space-x-2">
                    <Activity className="h-4 w-4 text-green-600" />
                    <span>Brown Noise</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Equal energy per octave squared, creating a rumbly sound that emphasizes low frequencies.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {getNoiseCharacteristics('brown').map((char, index) => (
                      <li key={index}>• {char}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Test Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Test Instructions</CardTitle>
            <CardDescription>
              What to listen for during the noise test
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">What to Listen For</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Consistent noise level across both channels</li>
                    <li>• No crackling or distortion</li>
                    <li>• Smooth frequency response</li>
                    <li>• No rattling or buzzing</li>
                    <li>• Balanced left/right output</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Common Issues</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Driver distortion or crackling</li>
                    <li>• Channel imbalance</li>
                    <li>• Frequency response issues</li>
                    <li>• Mechanical rattling</li>
                    <li>• Poor driver quality</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/headphones/frequency">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous: Frequency Response
            </Link>
          </Button>
          <Button asChild>
            <Link href="/headphones/phase">
              Next: Phase Test
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
