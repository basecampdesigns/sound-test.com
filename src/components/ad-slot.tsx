"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface AdSlotProps {
  className?: string;
  size?: "small" | "medium" | "large";
  placeholder?: string;
}

export function AdSlot({ 
  className, 
  size = "medium",
  placeholder = "Advertisement"
}: AdSlotProps) {
  const getSizeClasses = () => {
    switch (size) {
      case "small":
        return "h-32";
      case "large":
        return "h-64";
      default:
        return "h-48";
    }
  };

  return (
    <Card className={cn("border-dashed", className)}>
      <CardContent className={cn(
        "flex items-center justify-center",
        getSizeClasses()
      )}>
        <div className="text-center space-y-2">
          <Badge variant="outline" className="text-xs">
            {placeholder}
          </Badge>
          <p className="text-xs text-muted-foreground">
            Ad space reserved
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
