"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/ad-slot";
import { 
  Play, 
  Pause, 
  ArrowLeft,
  ArrowRight,
  Music,
  Mic,
  Volume2,
  Activity,
  Info,
  Zap
} from "lucide-react";
import Link from "next/link";
import { AudioEngine } from "@/lib/audio/AudioEngine";
import { frequencyToNote } from "@/lib/audio/utils";

export default function TunerPage() {
  const [isListening, setIsListening] = useState(false);
  const [detectedFrequency, setDetectedFrequency] = useState(0);
  const [detectedNote, setDetectedNote] = useState("");
  const [centsDeviation, setCentsDeviation] = useState(0);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [referencePitch, setReferencePitch] = useState(440);
  const [volume, setVolume] = useState(0.5);
  const [isPlayingTone, setIsPlayingTone] = useState(false);
  const [playbackFrequency, setPlaybackFrequency] = useState(440);
  
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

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
      stopListening();
      stopTone();
    };
  }, []);

  const startListening = async () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      // Get microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Create audio nodes
      const sourceNode = audioEngineRef.current.createMediaStreamSource(stream);
      const analyser = audioEngineRef.current.createAnalyser(2048);

      if (!sourceNode || !analyser) return;

      sourceNode.connect(analyser);
      sourceNodeRef.current = sourceNode;
      analyserRef.current = analyser;

      setIsListening(true);
      startFrequencyAnalysis();

    } catch (error) {
      console.error('Failed to start listening:', error);
    }
  };

  const stopListening = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (sourceNodeRef.current) {
      sourceNodeRef.current.disconnect();
      sourceNodeRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    setIsListening(false);
    setDetectedFrequency(0);
    setDetectedNote("");
    setCentsDeviation(0);
  };

  const startFrequencyAnalysis = () => {
    if (!analyserRef.current) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const analyze = () => {
      if (!isListening) return;

      analyser.getByteFrequencyData(dataArray);
      
      // Find peak frequency
      let maxIndex = 0;
      let maxValue = 0;
      
      for (let i = 0; i < bufferLength; i++) {
        if (dataArray[i] > maxValue) {
          maxValue = dataArray[i];
          maxIndex = i;
        }
      }

      // Convert index to frequency
      const frequency = (maxIndex * audioEngineRef.current!.getSampleRate()) / (2 * bufferLength);
      
      if (frequency > 20 && frequency < 20000 && maxValue > 50) {
        setDetectedFrequency(frequency);
        
        // Calculate note and cents deviation
        const noteData = frequencyToNote(frequency, referencePitch);
        const note = `${noteData.note}${noteData.octave}`;
        const cents = noteData.cents;
        
        setDetectedNote(note);
        setCentsDeviation(cents);
      }

      animationFrameRef.current = requestAnimationFrame(analyze);
    };

    analyze();
  };

  const startTone = () => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

      const oscillator = audioEngineRef.current.createOscillator();
      const gainNode = audioEngineRef.current.createGain();

      if (!oscillator || !gainNode) return;

      oscillator.type = 'sine';
      oscillator.frequency.value = playbackFrequency;
      gainNode.gain.value = volume;

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      oscillatorRef.current = oscillator;
      gainNodeRef.current = gainNode;

      oscillator.start();
      setIsPlayingTone(true);

    } catch (error) {
      console.error('Failed to start tone:', error);
    }
  };

  const stopTone = () => {
    if (oscillatorRef.current) {
      try {
        oscillatorRef.current.stop();
        oscillatorRef.current.disconnect();
      } catch (error) {
        // Oscillator might already be stopped
      }
      oscillatorRef.current = null;
    }
    setIsPlayingTone(false);
  };

  const toggleTone = () => {
    if (isPlayingTone) {
      stopTone();
    } else {
      startTone();
    }
  };

  const updatePlaybackFrequency = (freq: number) => {
    setPlaybackFrequency(freq);
    if (oscillatorRef.current) {
      oscillatorRef.current.frequency.value = freq;
    }
  };

  const getTuningStatus = (cents: number) => {
    const absCents = Math.abs(cents);
    if (absCents < 5) return { status: 'perfect', color: 'text-green-500', message: 'Perfect!' };
    if (absCents < 10) return { status: 'good', color: 'text-yellow-500', message: 'Good' };
    if (absCents < 20) return { status: 'fair', color: 'text-orange-500', message: 'Fair' };
    return { status: 'poor', color: 'text-red-500', message: 'Needs adjustment' };
  };

  const getTuningDirection = (cents: number) => {
    if (Math.abs(cents) < 5) return '';
    return cents > 0 ? '↑ Sharp' : '↓ Flat';
  };

  const getTuningColor = (cents: number) => {
    const absCents = Math.abs(cents);
    if (absCents < 5) return 'bg-green-500';
    if (absCents < 10) return 'bg-yellow-500';
    if (absCents < 20) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getTuningWidth = (cents: number) => {
    const absCents = Math.abs(cents);
    const maxCents = 50; // Maximum cents to display
    const width = Math.min((absCents / maxCents) * 100, 100);
    return `${width}%`;
  };

  const commonFrequencies = [
    { note: 'A4', freq: 440, description: 'Standard A' },
    { note: 'C4', freq: 261.63, description: 'Middle C' },
    { note: 'E4', freq: 329.63, description: 'E above middle C' },
    { note: 'G4', freq: 392.00, description: 'G above middle C' },
    { note: 'A3', freq: 220.00, description: 'A below middle C' },
    { note: 'A5', freq: 880.00, description: 'A above middle C' },
  ];

  return (
    <div className="container py-8 max-w-4xl">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/generator">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Generator
                </Link>
              </Button>
            </div>
            <h1 className="text-3xl font-bold">Chromatic Tuner</h1>
            <p className="text-muted-foreground">
              Precise tuning for any instrument
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Simplified Version
          </Badge>
        </div>

        {/* Main Tuner Display */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Music className="h-5 w-5 text-blue-600" />
              <span>Tuner Display</span>
            </CardTitle>
            <CardDescription>
              Listen to your instrument and see the tuning status
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Frequency Display */}
            <div className="text-center space-y-4">
              <div className="text-6xl font-bold text-primary">
                {detectedFrequency > 0 ? Math.round(detectedFrequency) : '--'}
              </div>
              <div className="text-2xl text-muted-foreground">Hz</div>
            </div>

            {/* Note Display */}
            {detectedNote && (
              <div className="text-center space-y-4">
                <div className="text-4xl font-bold">
                  {detectedNote}
                </div>
                <div className="text-lg text-muted-foreground">
                  {getTuningDirection(centsDeviation)}
                </div>
              </div>
            )}

            {/* Tuning Meter */}
            {detectedFrequency > 0 && (
              <div className="space-y-4">
                <div className="text-center">
                  <span className={`text-lg font-semibold ${getTuningStatus(centsDeviation).color}`}>
                    {getTuningStatus(centsDeviation).message}
                  </span>
                </div>
                
                <div className="relative">
                  <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${getTuningColor(centsDeviation)} transition-all duration-200`}
                      style={{ width: getTuningWidth(centsDeviation) }}
                    />
                  </div>
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1 h-4 bg-black rounded-full" />
                  <div className="flex justify-between text-xs text-muted-foreground mt-2">
                    <span>-50¢</span>
                    <span>0¢</span>
                    <span>+50¢</span>
                  </div>
                </div>

                <div className="text-center text-sm text-muted-foreground">
                  {Math.abs(centsDeviation).toFixed(1)} cents {centsDeviation > 0 ? 'sharp' : 'flat'}
                </div>
              </div>
            )}

            {/* Control Buttons */}
            <div className="flex gap-4 justify-center">
              <Button
                size="lg"
                onClick={isListening ? stopListening : startListening}
                className="flex-1 max-w-xs"
              >
                {isListening ? (
                  <>
                    <Pause className="h-4 w-4 mr-2" />
                    Stop Listening
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 mr-2" />
                    Start Listening
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Reference Tone Generator */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Volume2 className="h-5 w-5 text-green-600" />
              <span>Reference Tone</span>
            </CardTitle>
            <CardDescription>
              Play reference tones to help with tuning
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Frequency</label>
                  <div className="text-2xl font-bold text-primary">
                    {playbackFrequency} Hz
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Volume</label>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">0%</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={volume}
                      onChange={(e) => setVolume(parseFloat(e.target.value))}
                      className="flex-1"
                    />
                    <span className="text-sm text-muted-foreground">100%</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <Button
                  size="lg"
                  onClick={toggleTone}
                  className="w-full"
                >
                  {isPlayingTone ? (
                    <>
                      <Pause className="h-4 w-4 mr-2" />
                      Stop Tone
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Play Tone
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Common Frequencies */}
            <div className="space-y-3">
              <label className="text-sm font-medium">Quick Select</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {commonFrequencies.map((freq) => (
                  <Button
                    key={freq.note}
                    variant="outline"
                    size="sm"
                    onClick={() => updatePlaybackFrequency(freq.freq)}
                    className="text-xs"
                  >
                    <div className="text-center">
                      <div className="font-semibold">{freq.note}</div>
                      <div className="text-xs text-muted-foreground">{freq.freq} Hz</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Calibration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-purple-600" />
              <span>Calibration</span>
            </CardTitle>
            <CardDescription>
              Adjust the reference pitch for different tuning standards
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Reference Pitch (A4)</label>
                  <span className="text-sm text-muted-foreground">{referencePitch} Hz</span>
                </div>
                <input
                  type="range"
                  min="430"
                  max="450"
                  step="0.1"
                  value={referencePitch}
                  onChange={(e) => setReferencePitch(parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>430 Hz</span>
                  <span>450 Hz</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-sm font-medium">Common Standards</div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={referencePitch === 440 ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setReferencePitch(440)}
                    className="text-xs"
                  >
                    A440 (Standard)
                  </Button>
                  <Button
                    variant={referencePitch === 432 ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setReferencePitch(432)}
                    className="text-xs"
                  >
                    A432 (Alternative)
                  </Button>
                </div>
              </div>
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
              How to use the chromatic tuner effectively
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Tuning Process</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Click "Start Listening" to begin</li>
                    <li>• Play a note on your instrument</li>
                    <li>• Watch the frequency display</li>
                    <li>• Adjust tuning based on cents deviation</li>
                    <li>• Green = in tune, Red = needs adjustment</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Tips</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Use reference tones for comparison</li>
                    <li>• Tune in a quiet environment</li>
                    <li>• Play single notes clearly</li>
                    <li>• Adjust reference pitch if needed</li>
                    <li>• Check multiple strings/notes</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/generator">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Generator
            </Link>
          </Button>
          <Button asChild>
            <Link href="/hearing-check">
              Next: Hearing Check
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
