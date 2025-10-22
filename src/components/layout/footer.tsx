import Link from "next/link";
import { Volume2, Github, Heart } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="h-6 w-6 rounded bg-primary flex items-center justify-center">
                <Volume2 className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold">Sound Test</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Fast, privacy-first browser-based audio testing tools. 
              All processing happens in your browser.
            </p>
          </div>

          {/* Tools */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Audio Tools</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/headphones" className="text-muted-foreground hover:text-foreground">
                  Headphone Tests
                </Link>
              </li>
              <li>
                <Link href="/microphone" className="text-muted-foreground hover:text-foreground">
                  Microphone Tests
                </Link>
              </li>
              <li>
                <Link href="/generator" className="text-muted-foreground hover:text-foreground">
                  Tone Generator
                </Link>
              </li>
              <li>
                <Link href="/tuner" className="text-muted-foreground hover:text-foreground">
                  Chromatic Tuner
                </Link>
              </li>
              <li>
                <Link href="/metronome" className="text-muted-foreground hover:text-foreground">
                  Metronome
                </Link>
              </li>
              <li>
                <Link href="/recorder" className="text-muted-foreground hover:text-foreground">
                  Audio Recorder
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Resources</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/hearing-check" className="text-muted-foreground hover:text-foreground">
                  Hearing Check
                </Link>
              </li>
              <li>
                <Link href="/troubleshooter" className="text-muted-foreground hover:text-foreground">
                  Troubleshooter
                </Link>
              </li>
              <li>
                <Link href="/guides" className="text-muted-foreground hover:text-foreground">
                  Guides
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-foreground">
                  About
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/privacy" className="text-muted-foreground hover:text-foreground">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-muted-foreground hover:text-foreground">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <span>Made with</span>
            <Heart className="h-4 w-4 text-red-500" />
            <span>for audio enthusiasts</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground"
            >
              <Github className="h-5 w-5" />
              <span className="sr-only">GitHub</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              © 2024 Sound Test. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
