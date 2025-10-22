import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/ad-slot";
import { 
  ArrowLeft,
  ArrowRight,
  Info,
  Shield,
  Zap,
  BookOpen
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="container py-8 max-w-4xl">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/terms">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Terms
                </Link>
              </Button>
            </div>
            <h1 className="text-3xl font-bold">About Sound Test</h1>
            <p className="text-muted-foreground">
              Learn more about our mission and values
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            About Us
          </Badge>
        </div>

        {/* About Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Info className="h-5 w-5 text-blue-600" />
              <span>Our Mission</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Sound Test is dedicated to providing fast, privacy-first browser-based audio 
                testing tools. We believe that everyone should have access to professional-quality 
                audio testing tools without compromising their privacy or requiring complex software installations.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Our Values</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center space-y-3">
                  <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold">Privacy-First</h3>
                  <p className="text-sm text-muted-foreground">
                    All audio processing happens locally in your browser. We never access, 
                    store, or transmit your audio data.
                  </p>
                </div>
                <div className="text-center space-y-3">
                  <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Zap className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold">Fast & Reliable</h3>
                  <p className="text-sm text-muted-foreground">
                    Optimized for speed with Web Audio API. Get results instantly without 
                    waiting for server processing.
                  </p>
                </div>
                <div className="text-center space-y-3">
                  <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold">Educational</h3>
                  <p className="text-sm text-muted-foreground">
                    Learn about audio with our comprehensive guides and interactive 
                    troubleshooting tools.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">What We Offer</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="font-semibold">Audio Testing Tools</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Headphone testing and calibration</li>
                    <li>• Microphone level and quality testing</li>
                    <li>• Tone generation and frequency sweeps</li>
                    <li>• Chromatic tuner for instruments</li>
                    <li>• Metronome for timing practice</li>
                    <li>• Audio recording and playback</li>
                    <li>• Basic hearing check (educational)</li>
                  </ul>
                </div>
                <div className="space-y-3">
                  <h3 className="font-semibold">Educational Resources</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Comprehensive testing guides</li>
                    <li>• Audio troubleshooting tips</li>
                    <li>• Equipment recommendations</li>
                    <li>• Best practices for audio testing</li>
                    <li>• Common issues and solutions</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Technology</h2>
              <p className="text-muted-foreground">
                Sound Test is built using modern web technologies including Next.js, 
                Web Audio API, and Tailwind CSS. We leverage the power of your browser 
                to provide professional-grade audio testing capabilities without requiring 
                any software installation.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Privacy Commitment</h2>
              <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
                <div className="flex items-start space-x-3">
                  <Shield className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-green-800 dark:text-green-200">
                      Your Privacy is Our Priority
                    </h3>
                    <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                      We believe that audio testing should be private and secure. That's why 
                      all audio processing happens locally in your browser. We never access, 
                      store, or transmit your audio data. Your recordings and test results 
                      remain completely private.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Contact Us</h2>
              <p className="text-muted-foreground">
                We're always looking to improve our tools and add new features. If you have 
                suggestions, feedback, or questions, please don't hesitate to reach out 
                through our website.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Ad Space */}
        <AdSlot size="medium" placeholder="Advertisement Space" />

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/terms">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Terms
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