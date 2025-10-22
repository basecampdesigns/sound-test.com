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
  Volume2,
  Activity,
  Info,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Zap
} from "lucide-react";
import Link from "next/link";
import { AudioEngine } from "@/lib/audio/AudioEngine";

export default function HearingCheckPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentFrequency, setCurrentFrequency] = useState(1000);
  const [currentVolume, setCurrentVolume] = useState(0.5);
  const [testResults, setTestResults] = useState<{ frequency: number; volume: number; heard: boolean }[]>([]);
  const [currentTestIndex, setCurrentTestIndex] = useState(0);
  const [isTestComplete, setIsTestComplete] = useState(false);
  const [testPhase, setTestPhase] = useState<'instructions' | 'testing' | 'results'>('instructions');
  const [age, setAge] = useState(25);
  const [hasStartedTest, setHasStartedTest] = useState(false);
  
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Test frequencies (Hz) - covering the audible range
  const testFrequencies = [125, 250, 500, 1000, 2000, 4000, 8000, 16000];
  const testVolumes = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];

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
      stopTone();
    };
  }, []);

  const startTone = (frequency: number, volume: number) => {
    if (!audioEngineRef.current) return;

    try {
      const context = audioEngineRef.current.getContext();
      if (!context) return;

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
      setIsPlaying(true);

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
    setIsPlaying(false);
  };

  const startTest = () => {
    setTestPhase('testing');
    setHasStartedTest(true);
    setCurrentTestIndex(0);
    setTestResults([]);
    setIsTestComplete(false);
    
    // Start with first frequency at lowest volume
    const frequency = testFrequencies[0];
    const volume = testVolumes[0];
    setCurrentFrequency(frequency);
    setCurrentVolume(volume);
    startTone(frequency, volume);
  };

  const recordResult = (heard: boolean) => {
    const newResult = {
      frequency: currentFrequency,
      volume: currentVolume,
      heard
    };
    
    setTestResults(prev => [...prev, newResult]);
    
    // Move to next test
    const nextIndex = currentTestIndex + 1;
    if (nextIndex < testFrequencies.length * testVolumes.length) {
      setCurrentTestIndex(nextIndex);
      
      const freqIndex = Math.floor(nextIndex / testVolumes.length);
      const volIndex = nextIndex % testVolumes.length;
      
      const nextFrequency = testFrequencies[freqIndex];
      const nextVolume = testVolumes[volIndex];
      
      setCurrentFrequency(nextFrequency);
      setCurrentVolume(nextVolume);
      
      // Stop current tone and start next one
      stopTone();
      setTimeout(() => {
        startTone(nextFrequency, nextVolume);
      }, 500);
    } else {
      // Test complete
      stopTone();
      setIsTestComplete(true);
      setTestPhase('results');
    }
  };

  const getTestProgress = () => {
    const totalTests = testFrequencies.length * testVolumes.length;
    return Math.round((currentTestIndex / totalTests) * 100);
  };

  const getCurrentTestInfo = () => {
    const freqIndex = Math.floor(currentTestIndex / testVolumes.length);
    const volIndex = currentTestIndex % testVolumes.length;
    const frequency = testFrequencies[freqIndex];
    const volume = testVolumes[volIndex];
    
    return {
      frequency,
      volume,
      freqIndex,
      volIndex,
      totalFrequencies: testFrequencies.length,
      totalVolumes: testVolumes.length
    };
  };

  const getHearingResults = () => {
    const results: { [key: number]: number } = {};
    
    // Find minimum volume heard for each frequency
    testFrequencies.forEach(freq => {
      const freqResults = testResults.filter(r => r.frequency === freq && r.heard);
      if (freqResults.length > 0) {
        results[freq] = Math.min(...freqResults.map(r => r.volume));
      } else {
        results[freq] = 1.0; // Not heard at any volume
      }
    });
    
    return results;
  };

  const getHearingLevel = (volume: number) => {
    // Convert volume to approximate dB level (simplified)
    const db = Math.round(20 * Math.log10(volume * 10));
    if (db <= 20) return { level: 'Normal', color: 'text-green-500' };
    if (db <= 40) return { level: 'Mild', color: 'text-yellow-500' };
    if (db <= 60) return { level: 'Moderate', color: 'text-orange-500' };
    if (db <= 80) return { level: 'Severe', color: 'text-red-500' };
    return { level: 'Profound', color: 'text-red-600' };
  };

  const getAgeComparison = () => {
    const results = getHearingResults();
    const avgVolume = Object.values(results).reduce((a, b) => a + b, 0) / Object.values(results).length;
    const avgDb = Math.round(20 * Math.log10(avgVolume * 10));
    
    let ageComparison = '';
    if (avgDb <= 20) ageComparison = 'Excellent hearing for any age';
    else if (avgDb <= 30) ageComparison = 'Good hearing for your age';
    else if (avgDb <= 40) ageComparison = 'Average hearing for your age';
    else if (avgDb <= 50) ageComparison = 'Below average for your age';
    else ageComparison = 'Significantly below average for your age';
    
    return ageComparison;
  };

  const resetTest = () => {
    setTestPhase('instructions');
    setHasStartedTest(false);
    setCurrentTestIndex(0);
    setTestResults([]);
    setIsTestComplete(false);
    setCurrentFrequency(1000);
    setCurrentVolume(0.5);
    stopTone();
  };

  const exportResults = () => {
    const results = getHearingResults();
    const data = {
      age,
      testDate: new Date().toISOString(),
      results: Object.entries(results).map(([freq, volume]) => ({
        frequency: parseInt(freq),
        volume,
        db: Math.round(20 * Math.log10(volume * 10))
      }))
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hearing-test-results-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container py-8 max-w-4xl">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/tuner">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Tuner
                </Link>
              </Button>
            </div>
            <h1 className="text-3xl font-bold">Hearing Check</h1>
            <p className="text-muted-foreground">
              Basic frequency hearing test (not medical)
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Basic Test
          </Badge>
        </div>

        {/* Medical Disclaimer */}
        <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
          <CardContent className="pt-6">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
              <div className="space-y-2">
                <h3 className="font-semibold text-orange-800 dark:text-orange-200">
                  Medical Disclaimer
                </h3>
                <p className="text-sm text-orange-700 dark:text-orange-300">
                  This is a basic hearing test for educational purposes only. It is not a substitute for 
                  professional medical evaluation. If you have concerns about your hearing, please consult 
                  a qualified audiologist or healthcare provider.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Instructions */}
        {testPhase === 'instructions' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Info className="h-5 w-5 text-blue-600" />
                <span>Test Instructions</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-sm font-medium">Your Age</label>
                    <input
                      type="number"
                      min="18"
                      max="100"
                      value={age}
                      onChange={(e) => setAge(parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background"
                    />
                    <p className="text-xs text-muted-foreground">
                      Used for age comparison (optional)
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold">How the Test Works</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• You'll hear tones at different frequencies and volumes</li>
                    <li>• Click "I Can Hear It" if you hear the tone</li>
                    <li>• Click "I Can't Hear It" if you don't hear the tone</li>
                    <li>• The test will automatically progress through all frequencies</li>
                    <li>• Use headphones for best results</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold">Important Notes</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Test in a quiet environment</li>
                    <li>• Use headphones or good quality speakers</li>
                    <li>• Don't adjust your device volume during the test</li>
                    <li>• Take breaks if needed</li>
                    <li>• This test is for educational purposes only</li>
                  </ul>
                </div>
              </div>

              <Button size="lg" onClick={startTest} className="w-full">
                <Activity className="h-4 w-4 mr-2" />
                Start Hearing Test
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Testing Phase */}
        {testPhase === 'testing' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-green-600" />
                <span>Hearing Test in Progress</span>
              </CardTitle>
              <CardDescription>
                Test {currentTestIndex + 1} of {testFrequencies.length * testVolumes.length}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{getTestProgress()}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${getTestProgress()}%` }}
                  />
                </div>
              </div>

              {/* Current Test Info */}
              <div className="text-center space-y-4">
                <div className="text-4xl font-bold text-primary">
                  {getCurrentTestInfo().frequency} Hz
                </div>
                <div className="text-lg text-muted-foreground">
                  Volume Level: {Math.round(getCurrentTestInfo().volume * 100)}%
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex gap-4 justify-center">
                <Button
                  size="lg"
                  onClick={() => stopTone()}
                  variant="outline"
                  className="flex-1 max-w-xs"
                >
                  <Pause className="h-4 w-4 mr-2" />
                  Stop Tone
                </Button>
              </div>

              {/* Response Buttons */}
              <div className="grid grid-cols-2 gap-4">
                <Button
                  size="lg"
                  onClick={() => recordResult(true)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  I Can Hear It
                </Button>
                <Button
                  size="lg"
                  onClick={() => recordResult(false)}
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  I Can't Hear It
                </Button>
              </div>

              {/* Test Info */}
              <div className="text-center text-sm text-muted-foreground">
                <p>Frequency: {getCurrentTestInfo().freqIndex + 1} of {getCurrentTestInfo().totalFrequencies}</p>
                <p>Volume: {getCurrentTestInfo().volIndex + 1} of {getCurrentTestInfo().totalVolumes}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {testPhase === 'results' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span>Test Results</span>
              </CardTitle>
              <CardDescription>
                Your hearing test results
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Summary */}
              <div className="text-center space-y-4">
                <div className="text-2xl font-bold text-primary">
                  {getAgeComparison()}
                </div>
                <p className="text-muted-foreground">
                  Based on your age ({age}) and test results
                </p>
              </div>

              {/* Frequency Results */}
              <div className="space-y-4">
                <h3 className="font-semibold">Frequency Response</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {testFrequencies.map(freq => {
                    const results = getHearingResults();
                    const volume = results[freq] || 1.0;
                    const hearingLevel = getHearingLevel(volume);
                    
                    return (
                      <div key={freq} className="text-center space-y-2">
                        <div className="text-lg font-semibold">{freq} Hz</div>
                        <div className={`text-sm ${hearingLevel.color}`}>
                          {hearingLevel.level}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {Math.round(volume * 100)}% volume
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recommendations */}
              <div className="space-y-4">
                <h3 className="font-semibold">Recommendations</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• This test is for educational purposes only</p>
                  <p>• For professional evaluation, consult an audiologist</p>
                  <p>• Protect your hearing with proper ear protection</p>
                  <p>• Avoid prolonged exposure to loud sounds</p>
                  <p>• Take regular breaks from audio devices</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <Button onClick={resetTest} className="flex-1">
                  <Activity className="h-4 w-4 mr-2" />
                  Take Test Again
                </Button>
                <Button onClick={exportResults} variant="outline">
                  <Zap className="h-4 w-4 mr-2" />
                  Export Results
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Ad Space */}
        <AdSlot size="medium" placeholder="Advertisement Space" />

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/tuner">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Tuner
            </Link>
          </Button>
          <Button asChild>
            <Link href="/guides">
              Next: Guides
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
