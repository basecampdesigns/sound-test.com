import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/ad-slot";
import { 
  ArrowLeft,
  ArrowRight,
  Shield,
  Info
} from "lucide-react";

export default function PrivacyPage() {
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
            <h1 className="text-3xl font-bold">Privacy Policy</h1>
            <p className="text-muted-foreground">
              How we protect your privacy and data
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Legal Document
          </Badge>
        </div>

        {/* Privacy Policy Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-green-600" />
              <span>Privacy Policy</span>
            </CardTitle>
            <CardDescription>
              Last updated: January 1, 2024
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Our Commitment to Privacy</h2>
              <p className="text-muted-foreground">
                Sound Test is committed to protecting your privacy. This privacy policy explains 
                how we collect, use, and protect your information when you use our browser-based 
                audio testing tools.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Information We Collect</h2>
              <div className="space-y-3">
                <h3 className="font-semibold">No Personal Data Collection</h3>
                <p className="text-muted-foreground">
                  We do not collect, store, or transmit any personal information or audio data. 
                  All audio processing happens locally in your browser.
                </p>
                
                <h3 className="font-semibold">Technical Information</h3>
                <p className="text-muted-foreground">
                  We may collect anonymous technical information such as:
                </p>
                <ul className="space-y-1 text-sm text-muted-foreground ml-4">
                  <li>• Browser type and version</li>
                  <li>• Device information</li>
                  <li>• Usage statistics (anonymized)</li>
                  <li>• Error logs (no personal data)</li>
                </ul>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">How We Use Information</h2>
              <p className="text-muted-foreground">
                Any technical information we collect is used solely to:
              </p>
              <ul className="space-y-1 text-sm text-muted-foreground ml-4">
                <li>• Improve our services</li>
                <li>• Fix technical issues</li>
                <li>• Analyze usage patterns (anonymized)</li>
                <li>• Ensure security and performance</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Audio Data Privacy</h2>
              <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
                <div className="flex items-start space-x-3">
                  <Shield className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-green-800 dark:text-green-200">
                      Your Audio Stays Private
                    </h3>
                    <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                      All audio processing happens locally in your browser. We never access, 
                      store, or transmit your audio data. Your recordings and audio tests 
                      remain completely private.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Cookies and Tracking</h2>
              <p className="text-muted-foreground">
                We use minimal cookies for essential functionality only. We do not use 
                tracking cookies or third-party analytics that collect personal data.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Third-Party Services</h2>
              <p className="text-muted-foreground">
                We may use third-party services for hosting and analytics, but these 
                services do not have access to your audio data or personal information.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Your Rights</h2>
              <p className="text-muted-foreground">
                Since we don't collect personal data, there's no personal information 
                to access, modify, or delete. You have complete control over your audio data.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Changes to This Policy</h2>
              <p className="text-muted-foreground">
                We may update this privacy policy from time to time. Any changes will 
                be posted on this page with an updated revision date.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Contact Us</h2>
              <p className="text-muted-foreground">
                If you have any questions about this privacy policy, please contact us 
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
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
          </Button>
          <Button asChild>
            <Link href="/terms">
              Next: Terms of Service
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}