"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, Volume2, Mic } from "lucide-react";
import { cn } from "@/lib/utils";

interface DeviceCardProps {
  device: MediaDeviceInfo;
  isSelected?: boolean;
  isDefault?: boolean;
  onSelect?: () => void;
  className?: string;
}

export function DeviceCard({ 
  device, 
  isSelected = false, 
  isDefault = false, 
  onSelect,
  className 
}: DeviceCardProps) {
  const getDeviceIcon = (kind: string) => {
    switch (kind) {
      case "audioinput":
        return <Mic className="h-4 w-4" />;
      case "audiooutput":
        return <Volume2 className="h-4 w-4" />;
      default:
        return <Volume2 className="h-4 w-4" />;
    }
  };

  const getDeviceType = (kind: string) => {
    switch (kind) {
      case "audioinput":
        return "Microphone";
      case "audiooutput":
        return "Speaker/Headphone";
      default:
        return "Audio Device";
    }
  };

  return (
    <Card 
      className={cn(
        "cursor-pointer transition-all hover:shadow-md",
        isSelected && "ring-2 ring-primary",
        className
      )}
      onClick={onSelect}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getDeviceIcon(device.kind)}
            <CardTitle className="text-sm font-medium">
              {device.label || `${getDeviceType(device.kind)} ${device.deviceId.slice(0, 8)}`}
            </CardTitle>
          </div>
          {isSelected && (
            <Check className="h-4 w-4 text-primary" />
          )}
        </div>
        {isDefault && (
          <Badge variant="secondary" className="w-fit">
            Default
          </Badge>
        )}
      </CardHeader>
      <CardContent className="pt-0">
        <CardDescription className="text-xs">
          {getDeviceType(device.kind)}
        </CardDescription>
        {device.label && (
          <p className="text-xs text-muted-foreground mt-1">
            ID: {device.deviceId.slice(0, 16)}...
          </p>
        )}
      </CardContent>
    </Card>
  );
}
