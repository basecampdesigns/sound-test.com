import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/ad-slot";
import { 
  ArrowLeft,
  ArrowRight,
  Mic,
  Volume2,
  Activity,
  Info,
  CheckCircle,
  AlertTriangle,
  Zap,
  Shield
} from "lucide-react";

export default function MicrophoneTestGuidePage() {
  return (
    <div className="container py-8 max-w-4xl">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/guides">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Guides
                </Link>
              </Button>
            </div>
            <h1 className="text-3xl font-bold">Microphone Test Online Guide</h1>
            <p className="text-muted-foreground">
              Complete guide to testing your microphone for optimal performance
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Comprehensive Guide
          </Badge>
        </div>

        {/* Introduction */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Mic className="h-5 w-5 text-green-600" />
              <span>Introduction</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Testing your microphone is crucial for ensuring clear audio quality in recordings, 
              video calls, and live streaming. This guide will walk you through various tests you can 
              perform using browser-based tools to check levels, latency, and audio quality.
            </p>
            <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-green-800 dark:text-green-200">
                    Why Test Your Microphone?
                  </h3>
                  <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                    Regular testing helps identify issues like low levels, high latency, background noise, 
                    or distortion before they affect your audio quality during important calls or recordings.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Test Types */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-blue-600" />
              <span>Types of Microphone Tests</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center space-x-2">
                    <Volume2 className="h-4 w-4 text-green-600" />
                    <span>Level Meter Test</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Checks if your microphone is picking up sound and at what levels. 
                    You should see the meter respond to your voice.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Test microphone sensitivity</li>
                    <li>• Check for proper levels</li>
                    <li>• Verify audio input is working</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center space-x-2">
                    <Zap className="h-4 w-4 text-purple-600" />
                    <span>Latency Test</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Measures the delay between when you speak and when you hear it back. 
                    Lower latency is better for real-time communication.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Measure input/output delay</li>
                    <li>• Check for audio processing lag</li>
                    <li>• Test real-time performance</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-orange-600" />
                    <span>Audio Quality Test</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Records a sample of your voice to check for clarity, distortion, 
                    and overall audio quality.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Test voice clarity</li>
                    <li>• Check for distortion</li>
                    <li>• Verify frequency response</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center space-x-2">
                    <Activity className="h-4 w-4 text-blue-600" />
                    <span>Loopback Test</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Tests the complete audio path from microphone input to speaker output 
                    to identify any issues in the chain.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Test complete audio path</li>
                    <li>• Check for feedback issues</li>
                    <li>• Verify system audio settings</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Step-by-Step Testing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-purple-600" />
              <span>Step-by-Step Testing Process</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Step 1: Preparation</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Ensure your microphone is properly connected</li>
                  <li>• Grant microphone permissions to your browser</li>
                  <li>• Find a quiet environment for testing</li>
                  <li>• Close other applications that might use the microphone</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Step 2: Level Meter Test</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Start the level meter test</li>
                  <li>• Speak at normal volume</li>
                  <li>• Check that the meter responds to your voice</li>
                  <li>• Verify levels are in the optimal range (not too low or too high)</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Step 3: Latency Test</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Start the latency test</li>
                  <li>• Speak into the microphone</li>
                  <li>• Listen for the delay in playback</li>
                  <li>• Note the measured latency (lower is better)</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Step 4: Audio Quality Test</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Record a sample of your voice</li>
                  <li>• Speak clearly and at normal volume</li>
                  <li>• Play back the recording</li>
                  <li>• Check for clarity, distortion, or background noise</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Step 5: Loopback Test</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Start the loopback test</li>
                  <li>• Speak into the microphone</li>
                  <li>• Listen to the output through your speakers/headphones</li>
                  <li>• Check for any issues in the audio chain</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Common Issues */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <span>Common Issues and Solutions</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-3">
                  <h3 className="font-semibold text-orange-600">Low Audio Levels</h3>
                  <p className="text-sm text-muted-foreground">
                    Microphone is picking up sound but at very low levels.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Check microphone gain settings</li>
                    <li>• Verify device audio settings</li>
                    <li>• Test with different applications</li>
                    <li>• Check microphone positioning</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-orange-600">High Latency</h3>
                  <p className="text-sm text-muted-foreground">
                    Noticeable delay between speaking and hearing playback.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Close unnecessary applications</li>
                    <li>• Check audio driver settings</li>
                    <li>• Use lower buffer sizes</li>
                    <li>• Test with different audio devices</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-3">
                  <h3 className="font-semibold text-orange-600">Background Noise</h3>
                  <p className="text-sm text-muted-foreground">
                    Unwanted noise or interference in recordings.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Use a quieter environment</li>
                    <li>• Check microphone quality</li>
                    <li>• Enable noise reduction</li>
                    <li>• Check for electrical interference</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-orange-600">No Audio Input</h3>
                  <p className="text-sm text-muted-foreground">
                    Microphone is not being detected or not working.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Check microphone connection</li>
                    <li>• Verify device permissions</li>
                    <li>• Test with different applications</li>
                    <li>• Check device manager</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Best Practices */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-green-600" />
              <span>Best Practices</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Testing Environment</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Use a quiet room for testing</li>
                  <li>• Avoid background noise</li>
                  <li>• Test at consistent distances</li>
                  <li>• Use high-quality audio sources</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Microphone Setup</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Position microphone correctly</li>
                  <li>• Use appropriate gain levels</li>
                  <li>• Test different positions</li>
                  <li>• Check for wind or breath noise</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ad Space */}
        <AdSlot size="medium" placeholder="Advertisement Space" />

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/guides">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Guides
            </Link>
          </Button>
          <Button asChild>
            <Link href="/">
              Back to Home
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
