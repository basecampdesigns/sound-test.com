import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/ad-slot";
import { 
  ArrowLeft,
  ArrowRight,
  Headphones,
  Volume2,
  Activity,
  Info,
  CheckCircle,
  AlertTriangle,
  Zap,
  Shield
} from "lucide-react";

export default function HeadphoneTestGuidePage() {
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
            <h1 className="text-3xl font-bold">Headphone Test Online Guide</h1>
            <p className="text-muted-foreground">
              Complete guide to testing your headphones for optimal performance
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
              <Headphones className="h-5 w-5 text-blue-600" />
              <span>Introduction</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Testing your headphones is essential to ensure they're working properly and providing 
              the best audio experience. This guide will walk you through various tests you can perform 
              using browser-based tools to check stereo imaging, frequency response, and driver quality.
            </p>
            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-blue-800 dark:text-blue-200">
                    Why Test Your Headphones?
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                    Regular testing helps identify issues like channel imbalance, frequency response problems, 
                    or driver damage before they become noticeable during normal use.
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
              <Activity className="h-5 w-5 text-green-600" />
              <span>Types of Headphone Tests</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center space-x-2">
                    <Volume2 className="h-4 w-4 text-blue-600" />
                    <span>Left/Right Channel Test</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Verifies that both channels are working and balanced. You should hear sound 
                    clearly from both left and right sides.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Test each channel individually</li>
                    <li>• Check for volume differences</li>
                    <li>• Verify stereo imaging</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center space-x-2">
                    <Activity className="h-4 w-4 text-green-600" />
                    <span>Frequency Response Test</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Tests how well your headphones reproduce different frequencies across the 
                    audible spectrum.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Test low frequencies (bass)</li>
                    <li>• Test mid frequencies (vocals)</li>
                    <li>• Test high frequencies (treble)</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-purple-600" />
                    <span>Driver Quality Test</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Checks for distortion, rattling, or other issues that indicate driver problems.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Listen for distortion</li>
                    <li>• Check for rattling sounds</li>
                    <li>• Test at different volumes</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center space-x-2">
                    <Zap className="h-4 w-4 text-orange-600" />
                    <span>Balance Test</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Ensures both channels have equal volume and frequency response.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Compare left and right channels</li>
                    <li>• Check for volume differences</li>
                    <li>• Test frequency balance</li>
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
                  <li>• Ensure your headphones are properly connected</li>
                  <li>• Set your device volume to a comfortable level</li>
                  <li>• Find a quiet environment for testing</li>
                  <li>• Close other audio applications</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Step 2: Left/Right Channel Test</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Play a test tone through the left channel only</li>
                  <li>• Verify you hear sound only in the left ear</li>
                  <li>• Repeat for the right channel</li>
                  <li>• Check that both channels have equal volume</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Step 3: Frequency Response Test</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Start with low frequencies (20-200 Hz)</li>
                  <li>• Test mid frequencies (200-2000 Hz)</li>
                  <li>• Test high frequencies (2000-20000 Hz)</li>
                  <li>• Listen for any frequency ranges that sound weak or distorted</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Step 4: Driver Quality Test</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Play tones at different volume levels</li>
                  <li>• Listen for distortion or rattling</li>
                  <li>• Test both channels for consistency</li>
                  <li>• Check for any unusual sounds or artifacts</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Step 5: Balance Verification</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Play stereo test tones</li>
                  <li>• Verify sound appears centered</li>
                  <li>• Check for any left/right bias</li>
                  <li>• Test with different frequency ranges</li>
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
                  <h3 className="font-semibold text-orange-600">Channel Imbalance</h3>
                  <p className="text-sm text-muted-foreground">
                    One channel is louder than the other or missing entirely.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Check headphone connection</li>
                    <li>• Test with different audio sources</li>
                    <li>• Check device audio settings</li>
                    <li>• Try different headphones</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-orange-600">Frequency Response Issues</h3>
                  <p className="text-sm text-muted-foreground">
                    Certain frequency ranges sound weak or distorted.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Check for driver damage</li>
                    <li>• Test with different audio sources</li>
                    <li>• Verify headphone specifications</li>
                    <li>• Check for software equalization</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-3">
                  <h3 className="font-semibold text-orange-600">Distortion or Rattling</h3>
                  <p className="text-sm text-muted-foreground">
                    Unusual sounds or distortion during playback.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Check for physical damage</li>
                    <li>• Test at lower volumes</li>
                    <li>• Check for debris in drivers</li>
                    <li>• Verify audio source quality</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-orange-600">No Sound</h3>
                  <p className="text-sm text-muted-foreground">
                    Complete lack of audio from one or both channels.
                  </p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Check headphone connection</li>
                    <li>• Verify device audio settings</li>
                    <li>• Test with different devices</li>
                    <li>• Check for cable damage</li>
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
                  <li>• Test at consistent volume levels</li>
                  <li>• Use high-quality audio sources</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Maintenance</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Clean headphones regularly</li>
                  <li>• Store properly when not in use</li>
                  <li>• Avoid extreme temperatures</li>
                  <li>• Handle with care</li>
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
            <Link href="/guides/microphone-test">
              Next: Microphone Test Guide
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
