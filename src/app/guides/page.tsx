import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/ad-slot";
import { 
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Headphones,
  Mic,
  Info,
  Zap,
  Shield,
  Activity
} from "lucide-react";

export default function GuidesPage() {
  const guides = [
    {
      title: "Headphone Test Online Guide",
      description: "Learn how to test your headphones for stereo imaging, frequency response, and driver quality",
      href: "/guides/headphone-test",
      icon: Headphones,
      color: "bg-blue-500",
      features: [
        "Left/Right Channel Test",
        "Frequency Response Testing",
        "Stereo Imaging Check",
        "Driver Quality Assessment",
        "Balance Testing"
      ]
    },
    {
      title: "Microphone Test Online Guide",
      description: "Discover how to test your microphone for levels, latency, and audio quality",
      href: "/guides/microphone-test",
      icon: Mic,
      color: "bg-green-500",
      features: [
        "Level Meter Testing",
        "Latency Measurement",
        "Audio Quality Check",
        "Loopback Testing",
        "Quick Recording Test"
      ]
    }
  ];

  return (
    <div className="container py-8 max-w-4xl">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/hearing-check">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Hearing Check
                </Link>
              </Button>
            </div>
            <h1 className="text-3xl font-bold">Audio Testing Guides</h1>
            <p className="text-muted-foreground">
              Comprehensive guides for testing your audio equipment
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Educational Content
          </Badge>
        </div>

        {/* Introduction */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              <span>About These Guides</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Our comprehensive guides will help you understand how to properly test your audio equipment 
              using browser-based tools. Each guide covers the essential tests you need to perform to 
              ensure your headphones and microphones are working optimally.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center space-y-2">
                <div className="mx-auto w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Shield className="h-4 w-4 text-primary" />
                </div>
                <h3 className="text-sm font-semibold">Privacy-First</h3>
                <p className="text-xs text-muted-foreground">
                  All testing happens in your browser
                </p>
              </div>
              <div className="text-center space-y-2">
                <div className="mx-auto w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Zap className="h-4 w-4 text-primary" />
                </div>
                <h3 className="text-sm font-semibold">Fast & Easy</h3>
                <p className="text-xs text-muted-foreground">
                  Get results in seconds
                </p>
              </div>
              <div className="text-center space-y-2">
                <div className="mx-auto w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Activity className="h-4 w-4 text-primary" />
                </div>
                <h3 className="text-sm font-semibold">Comprehensive</h3>
                <p className="text-xs text-muted-foreground">
                  Cover all essential tests
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Guides Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {guides.map((guide) => {
            const Icon = guide.icon;
            return (
              <Card key={guide.title} className="group hover:shadow-lg transition-all duration-200">
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className={`p-3 rounded-lg ${guide.color} text-white`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{guide.title}</CardTitle>
                      <CardDescription className="text-sm">
                        {guide.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {guide.features.map((feature) => (
                      <li key={feature} className="flex items-center">
                        <div className="w-1 h-1 bg-primary rounded-full mr-2" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button asChild className="w-full group-hover:bg-primary/90">
                    <Link href={guide.href}>
                      Read Guide
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Ad Space */}
        <AdSlot size="medium" placeholder="Advertisement Space" />

        {/* Additional Resources */}
        <Card>
          <CardHeader>
            <CardTitle>Additional Resources</CardTitle>
            <CardDescription>
              More information about audio testing and equipment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2">Testing Tips</h3>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• Use headphones for best results</li>
                  <li>• Test in a quiet environment</li>
                  <li>• Check multiple frequencies</li>
                  <li>• Test both channels separately</li>
                  <li>• Compare with known good equipment</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Common Issues</h3>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• Channel imbalance</li>
                  <li>• Frequency response problems</li>
                  <li>• Driver damage or distortion</li>
                  <li>• Connection issues</li>
                  <li>• Software configuration problems</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/hearing-check">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Hearing Check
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
