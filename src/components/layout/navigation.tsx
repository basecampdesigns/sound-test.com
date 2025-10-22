"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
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
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const navigation = [
  {
    name: "Headphones",
    href: "/headphones",
    icon: Headphones,
    description: "Test stereo, frequency response, and more",
  },
  {
    name: "Microphone",
    href: "/microphone",
    icon: Mic,
    description: "Test mic levels, latency, and quality",
  },
  {
    name: "Generator",
    href: "/generator",
    icon: Volume2,
    description: "Generate tones, noise, and sweeps",
  },
  {
    name: "Tuner",
    href: "/tuner",
    icon: Music,
    description: "Chromatic tuner for instruments",
  },
  {
    name: "Metronome",
    href: "/metronome",
    icon: Clock,
    description: "Precise timing and tempo",
  },
  {
    name: "Recorder",
    href: "/recorder",
    icon: MicIcon,
    description: "Record audio locally",
  },
  {
    name: "Hearing Check",
    href: "/hearing-check",
    icon: Activity,
    description: "Interactive hearing test",
  },
  {
    name: "Troubleshooter",
    href: "/troubleshooter",
    icon: Wrench,
    description: "Diagnose audio issues",
  },
  {
    name: "Guides",
    href: "/guides",
    icon: BookOpen,
    description: "Learn about audio testing",
  },
];

export function Navigation() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <Volume2 className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold">Sound Test</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            
            return (
              <Button
                key={item.name}
                variant={isActive ? "default" : "ghost"}
                size="sm"
                asChild
                className="h-9"
              >
                <Link href={item.href} className="flex items-center space-x-2">
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              </Button>
            );
          })}
        </div>

        {/* Theme Toggle & Mobile Menu */}
        <div className="flex items-center space-x-2">
          <ThemeToggle />
          
          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-background/95 backdrop-blur">
          <div className="container py-4">
            <div className="grid grid-cols-1 gap-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);
                
                return (
                  <Button
                    key={item.name}
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    asChild
                    className="justify-start h-auto p-3"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Link href={item.href} className="flex items-start space-x-3">
                      <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
                      <div className="text-left">
                        <div className="font-medium">{item.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {item.description}
                        </div>
                      </div>
                    </Link>
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
