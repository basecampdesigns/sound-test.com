import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PrivacyPill } from "@/components/privacy-pill";
import { AdSlot } from "@/components/ad-slot";
import {
  Headphones,
  Mic,
  Volume2,
  Music,
  Clock,
  MicIcon,
  Activity,
  Wrench,
  BookOpen,
  ArrowRight,
  Shield,
  Zap,
} from "lucide-react";

const tools = [
  {
    name: "Headphone Tests",
    href: "/headphones",
    icon: Headphones,
    description: "Test stereo imaging, frequency response, and driver quality",
    features: ["Left/Right Test", "Balance Test", "Frequency Sweep", "Noise Test"],
    color: "bg-blue-500",
  },
  {
    name: "Microphone Tests",
    href: "/microphone",
    icon: Mic,
    description: "Test microphone levels, latency, and audio quality",
    features: ["Level Meter", "Loopback Test", "Latency Test", "Quick Recorder"],
    color: "bg-green-500",
  },
  {
    name: "Tone Generator",
    href: "/generator",
    icon: Volume2,
    description: "Generate tones, noise, and frequency sweeps",
    features: ["Tone Generator", "Noise Generator", "Sweep Generator", "Export WAV"],
    color: "bg-purple-500",
  },
  {
    name: "Chromatic Tuner",
    href: "/tuner",
    icon: Music,
    description: "Precise tuning for any instrument",
    features: ["Real-time Detection", "Instrument Presets", "Visual Feedback", "Cents Display"],
    color: "bg-orange-500",
  },
  {
    name: "Metronome",
    href: "/metronome",
    icon: Clock,
    description: "Precise timing with customizable patterns",
    features: ["Tap Tempo", "Time Signatures", "Accent Patterns", "Visual Metronome"],
    color: "bg-red-500",
  },
  {
    name: "Audio Recorder",
    href: "/recorder",
    icon: MicIcon,
    description: "Record audio locally in your browser",
    features: ["Local Recording", "Waveform Display", "Export Formats", "Playback Controls"],
    color: "bg-indigo-500",
  },
  {
    name: "Hearing Check",
    href: "/hearing-check",
    icon: Activity,
    description: "Interactive hearing test (not medical)",
    features: ["Frequency Test", "Audiogram", "Age Comparison", "Export Results"],
    color: "bg-pink-500",
  },
  {
    name: "Troubleshooter",
    href: "/troubleshooter",
    icon: Wrench,
    description: "Diagnose and fix audio issues",
    features: ["Issue Detection", "Step-by-step Fixes", "Device Checks", "Permission Help"],
    color: "bg-yellow-500",
  },
];

export default function Home() {
  return (
    <div className="container py-8 space-y-12">
      {/* Hero Section */}
      <section className="text-center space-y-6 py-12">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Browser-Based
            <br />
            <span className="text-primary">Audio Tools</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Fast, privacy-first audio testing tools. Test headphones, microphones, 
            generate tones, and more - all in your browser.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <PrivacyPill variant="success" size="lg" />
          <Badge variant="outline" className="text-sm">
            <Zap className="h-3 w-3 mr-1" />
            No server uploads
          </Badge>
          <Badge variant="outline" className="text-sm">
            <Shield className="h-3 w-3 mr-1" />
            Privacy-first
          </Badge>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg" className="text-lg px-8">
            <Link href="/headphones">
              Start Testing
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="text-lg px-8">
            <Link href="/guides">
              Learn More
            </Link>
          </Button>
        </div>
      </section>

      {/* Tools Grid */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold">Audio Testing Tools</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Comprehensive audio testing suite with professional-grade tools
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Card key={tool.name} className="group hover:shadow-lg transition-all duration-200">
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${tool.color} text-white`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{tool.name}</CardTitle>
                    </div>
                  </div>
                  <CardDescription className="text-sm">
                    {tool.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {tool.features.map((feature) => (
                      <li key={feature} className="flex items-center">
                        <div className="w-1 h-1 bg-primary rounded-full mr-2" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button asChild className="w-full group-hover:bg-primary/90">
                    <Link href={tool.href}>
                      Open Tool
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold">Why Choose Sound Test?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Professional audio testing tools with privacy and performance in mind
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Privacy-First</h3>
            <p className="text-muted-foreground">
              All audio processing happens in your browser. No uploads, no tracking, 
              no data collection.
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Lightning Fast</h3>
            <p className="text-muted-foreground">
              Optimized for speed with Web Audio API. Get results instantly 
              without waiting for server processing.
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Educational</h3>
            <p className="text-muted-foreground">
              Learn about audio with our comprehensive guides and 
              interactive troubleshooting tools.
            </p>
          </div>
        </div>
      </section>

      {/* Ad Space */}
      <section className="py-8">
        <AdSlot size="large" placeholder="Advertisement Space" />
      </section>
    </div>
  );
}
