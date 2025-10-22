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
  MicIcon, 
  Volume2,
  ArrowLeft,
  ArrowRight,
  Settings,
  Info,
  Download,
  Trash2,
  Activity
} from "lucide-react";
import Link from "next/link";
import { useMediaStream } from "@/hooks/useMediaStream";
import { AnalyserVisualizer } from "@/lib/audio/AnalyserVisualizer";

export default function RecorderPreviewPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [audioLevel, setAudioLevel] = useState(0);
  const [recordingFormat, setRecordingFormat] = useState<'webm' | 'wav'>('webm');
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const { stream, isActive: streamActive, isLoading, error, startStream, stopStream, analyserNode } = useMediaStream({
    autoStart: false,
    onAudioLevel: (level) => {
      setAudioLevel(level);
    },
  });

  useEffect(() => {
    return () => {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      if (audioURL) {
        URL.revokeObjectURL(audioURL);
      }
    };
  }, [audioURL]);

  const startRecording = async () => {
    if (!stream) {
      await startStream();
      return;
    }

    try {
      const mimeType = recordingFormat === 'webm' ? 'audio/webm' : 'audio/wav';
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        setRecordedAudio(audioBlob);
        
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);
        
        if (audioElementRef.current) {
          audioElementRef.current.src = url;
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start recording timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 0.1);
      }, 100);

    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }
    
    setIsRecording(false);
  };

  const playRecording = () => {
    if (audioElementRef.current) {
      if (isPlaying) {
        audioElementRef.current.pause();
        setIsPlaying(false);
      } else {
        audioElementRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const downloadRecording = () => {
    if (recordedAudio && audioURL) {
      const a = document.createElement('a');
      a.href = audioURL;
      a.download = `recording-${Date.now()}.${recordingFormat}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const clearRecording = () => {
    if (audioURL) {
      URL.revokeObjectURL(audioURL);
    }
    setRecordedAudio(null);
    setAudioURL(null);
    setRecordingTime(0);
    setIsPlaying(false);
    
    if (audioElementRef.current) {
      audioElementRef.current.src = '';
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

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
            <h1 className="text-3xl font-bold">Recorder Preview</h1>
            <p className="text-muted-foreground">
              Preview microphone recording with waveform display
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Easy
          </Badge>
        </div>

        {/* Recording Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MicIcon className="h-5 w-5 text-orange-600" />
              <span>Recording Status</span>
            </CardTitle>
            <CardDescription>
              Current recording status and audio levels
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">
                  {isRecording ? 'Recording' : 'Stopped'}
                </div>
                <div className="text-sm text-muted-foreground">Status</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">
                  {formatTime(recordingTime)}
                </div>
                <div className="text-sm text-muted-foreground">Duration</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">
                  {Math.round(audioLevel * 100)}%
                </div>
                <div className="text-sm text-muted-foreground">Audio Level</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Audio Visualizer */}
        {analyserNode && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-purple-600" />
                <span>Live Audio Visualizer</span>
              </CardTitle>
              <CardDescription>
                Real-time waveform and frequency analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <AnalyserVisualizer 
                  analyser={analyserNode}
                  type="waveform"
                  width={400}
                  height={200}
                />
                <AnalyserVisualizer 
                  analyser={analyserNode}
                  type="frequency"
                  width={400}
                  height={150}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recording Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5 text-blue-600" />
              <span>Recording Controls</span>
            </CardTitle>
            <CardDescription>
              Control recording parameters and playback
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Format Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                variant={recordingFormat === 'webm' ? 'default' : 'outline'}
                onClick={() => setRecordingFormat('webm')}
                className="flex items-center space-x-2"
              >
                <Volume2 className="h-4 w-4" />
                <span>WebM</span>
              </Button>
              <Button
                variant={recordingFormat === 'wav' ? 'default' : 'outline'}
                onClick={() => setRecordingFormat('wav')}
                className="flex items-center space-x-2"
              >
                <MicIcon className="h-4 w-4" />
                <span>WAV</span>
              </Button>
            </div>

            {/* Volume Control */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Playback Volume</label>
                <span className="text-sm text-muted-foreground">{Math.round(volume * 100)}%</span>
              </div>
              <Slider
                value={[volume]}
                onValueChange={([value]) => setVolume(value)}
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

            {/* Control Buttons */}
            <div className="flex gap-4">
              <Button
                size="lg"
                onClick={isRecording ? stopRecording : startRecording}
                className="flex-1"
                disabled={isLoading}
              >
                {isRecording ? (
                  <>
                    <Pause className="h-4 w-4 mr-2" />
                    Stop Recording
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Start Recording
                  </>
                )}
              </Button>
              {recordedAudio && (
                <>
                  <Button
                    variant="outline"
                    onClick={playRecording}
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-4 w-4 mr-2" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Play
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={downloadRecording}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    onClick={clearRecording}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Audio Player */}
        {recordedAudio && (
          <Card>
            <CardHeader>
              <CardTitle>Recorded Audio</CardTitle>
              <CardDescription>
                Playback your recorded audio
              </CardDescription>
            </CardHeader>
            <CardContent>
              <audio
                ref={audioElementRef}
                controls
                className="w-full"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
              >
                Your browser does not support the audio element.
              </audio>
            </CardContent>
          </Card>
        )}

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
                  <h3 className="font-semibold mb-2">Recording Tips</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Speak at normal volume levels</li>
                    <li>• Maintain consistent distance from mic</li>
                    <li>• Test different audio content</li>
                    <li>• Check for background noise</li>
                    <li>• Monitor audio levels during recording</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">What to Listen For</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Clear, undistorted audio</li>
                    <li>• Good frequency response</li>
                    <li>• Low background noise</li>
                    <li>• Consistent levels</li>
                    <li>• No dropouts or artifacts</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Format Guide */}
        <Card>
          <CardHeader>
            <CardTitle>Recording Formats</CardTitle>
            <CardDescription>
              Understanding different audio recording formats
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">WebM Format</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Compressed audio format</li>
                    <li>• Smaller file sizes</li>
                    <li>• Good for web applications</li>
                    <li>• Supported by most browsers</li>
                    <li>• May have slight quality loss</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">WAV Format</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Uncompressed audio format</li>
                    <li>• Larger file sizes</li>
                    <li>• Highest quality</li>
                    <li>• Professional audio standard</li>
                    <li>• No quality loss</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/microphone/latency">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous: Latency Test
            </Link>
          </Button>
          <Button asChild>
            <Link href="/generator">
              Next: Tone Generator
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
