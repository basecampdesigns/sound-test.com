import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/ad-slot";
import { 
  ArrowLeft,
  ArrowRight,
  Headphones,
  Info,
  Construction
} from "lucide-react";

export default function HeadphonesPage() {
  return (
    <div className="container py-8 max-w-4xl">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Link>
              </Button>
            </div>
            <h1 className="text-3xl font-bold">Headphone Tests</h1>
            <p className="text-muted-foreground">
              Test stereo imaging, frequency response, and driver quality
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Coming Soon
          </Badge>
        </div>

        {/* Coming Soon Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Construction className="h-5 w-5 text-orange-600" />
              <span>Feature Coming Soon</span>
            </CardTitle>
            <CardDescription>
              This feature is currently under development
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center">
                <Headphones className="h-8 w-8 text-orange-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Headphone Testing Tools</h2>
                <p className="text-muted-foreground">
                  Comprehensive headphone testing suite is being developed
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold">Planned Features</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Left/Right Channel Test</li>
                <li>• Balance Test</li>
                <li>• Frequency Sweep</li>
                <li>• Noise Test</li>
                <li>• Driver Quality Assessment</li>
                <li>• Stereo Imaging Check</li>
              </ul>
            </div>

            <div className="flex gap-4">
              <Button asChild className="flex-1">
                <Link href="/guides/headphone-test">
                  Read Guide
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/generator">
                  Try Tone Generator
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Ad Space */}
        <AdSlot size="medium" placeholder="Advertisement Space" />

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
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