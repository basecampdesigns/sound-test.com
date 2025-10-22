"use client";

import { Badge } from "@/components/ui/badge";
import { Shield, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface PrivacyPillProps {
  className?: string;
  variant?: "default" | "success" | "warning";
  size?: "sm" | "md" | "lg";
}

export function PrivacyPill({ 
  className, 
  variant = "default",
  size = "md"
}: PrivacyPillProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case "success":
        return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800";
      case "warning":
        return "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800";
      default:
        return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800";
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case "sm":
        return "text-xs px-2 py-1";
      case "lg":
        return "text-sm px-4 py-2";
      default:
        return "text-xs px-3 py-1.5";
    }
  };

  return (
    <Badge 
      variant="outline"
      className={cn(
        "inline-flex items-center space-x-1 font-medium",
        getVariantStyles(),
        getSizeStyles(),
        className
      )}
    >
      <Shield className="h-3 w-3" />
      <span>All processing happens in your browser</span>
      <Lock className="h-3 w-3" />
    </Badge>
  );
}
