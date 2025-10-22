import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/ad-slot";
import { 
  ArrowLeft,
  ArrowRight,
  FileText,
  Info
} from "lucide-react";

export default function TermsPage() {
  return (
    <div className="container py-8 max-w-4xl">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/privacy">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Privacy
                </Link>
              </Button>
            </div>
            <h1 className="text-3xl font-bold">Terms of Service</h1>
            <p className="text-muted-foreground">
              Terms and conditions for using Sound Test
            </p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Info className="h-3 w-3 mr-1" />
            Legal Document
          </Badge>
        </div>

        {/* Terms Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <span>Terms of Service</span>
            </CardTitle>
            <CardDescription>
              Last updated: January 1, 2024
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Acceptance of Terms</h2>
              <p className="text-muted-foreground">
                By accessing and using Sound Test, you accept and agree to be bound by 
                the terms and provision of this agreement.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Use License</h2>
              <p className="text-muted-foreground">
                Permission is granted to temporarily use Sound Test for personal, 
                non-commercial transitory viewing only. This is the grant of a license, 
                not a transfer of title, and under this license you may not:
              </p>
              <ul className="space-y-1 text-sm text-muted-foreground ml-4">
                <li>• Modify or copy the materials</li>
                <li>• Use the materials for any commercial purpose</li>
                <li>• Attempt to reverse engineer any software</li>
                <li>• Remove any copyright or proprietary notations</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Disclaimer</h2>
              <p className="text-muted-foreground">
                The materials on Sound Test are provided on an 'as is' basis. Sound Test 
                makes no warranties, expressed or implied, and hereby disclaims and negates 
                all other warranties including without limitation, implied warranties or 
                conditions of merchantability, fitness for a particular purpose, or 
                non-infringement of intellectual property or other violation of rights.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Medical Disclaimer</h2>
              <p className="text-muted-foreground">
                The hearing check and audio testing tools provided on Sound Test are for 
                educational and entertainment purposes only. They are not intended to 
                diagnose, treat, cure, or prevent any medical condition. Always consult 
                with a qualified healthcare professional for medical advice.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Limitations</h2>
              <p className="text-muted-foreground">
                In no event shall Sound Test or its suppliers be liable for any damages 
                (including, without limitation, damages for loss of data or profit, or due 
                to business interruption) arising out of the use or inability to use the 
                materials on Sound Test, even if Sound Test or a Sound Test authorized 
                representative has been notified orally or in writing of the possibility 
                of such damage.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Accuracy of Materials</h2>
              <p className="text-muted-foreground">
                The materials appearing on Sound Test could include technical, typographical, 
                or photographic errors. Sound Test does not warrant that any of the materials 
                on its website are accurate, complete, or current.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Links</h2>
              <p className="text-muted-foreground">
                Sound Test has not reviewed all of the sites linked to our website and is 
                not responsible for the contents of any such linked site. The inclusion of 
                any link does not imply endorsement by Sound Test of the site.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Modifications</h2>
              <p className="text-muted-foreground">
                Sound Test may revise these terms of service for its website at any time 
                without notice. By using this website you are agreeing to be bound by the 
                then current version of these terms of service.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Governing Law</h2>
              <p className="text-muted-foreground">
                These terms and conditions are governed by and construed in accordance with 
                the laws and you irrevocably submit to the exclusive jurisdiction of the 
                courts in that state or location.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Ad Space */}
        <AdSlot size="medium" placeholder="Advertisement Space" />

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/privacy">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Privacy
            </Link>
          </Button>
          <Button asChild>
            <Link href="/about">
              Next: About Us
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}