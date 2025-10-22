"use client";

import React, { useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';

export interface AnalyserVisualizerProps {
  analyser: AnalyserNode | null;
  type?: 'frequency' | 'waveform' | 'both';
  width?: number;
  height?: number;
  barCount?: number;
  color?: string;
  backgroundColor?: string;
  showGrid?: boolean;
  showLabels?: boolean;
  className?: string;
  onDataUpdate?: (data: { frequency: Uint8Array; waveform: Uint8Array }) => void;
}

export function AnalyserVisualizer({
  analyser,
  type = 'frequency',
  width = 400,
  height = 200,
  barCount = 64,
  color = 'hsl(var(--primary))',
  backgroundColor = 'hsl(var(--muted))',
  showGrid = true,
  showLabels = false,
  className,
  onDataUpdate,
}: AnalyserVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const frequencyDataRef = useRef<Uint8Array>(new Uint8Array(barCount));
  const waveformDataRef = useRef<Uint8Array>(new Uint8Array(barCount));

  const draw = useCallback(() => {
    if (!analyser || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Get data from analyser
    if (type === 'frequency' || type === 'both') {
      const frequencyData = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(frequencyData);
      frequencyDataRef.current = frequencyData;
    }
    if (type === 'waveform' || type === 'both') {
      const waveformData = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteTimeDomainData(waveformData);
      waveformDataRef.current = waveformData;
    }

    // Notify parent of data update
    onDataUpdate?.({
      frequency: frequencyDataRef.current,
      waveform: waveformDataRef.current,
    });

    // Clear canvas
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // Draw grid
    if (showGrid) {
      ctx.strokeStyle = 'hsl(var(--muted-foreground) / 0.2)';
      ctx.lineWidth = 1;
      
      // Horizontal grid lines
      for (let i = 0; i <= 4; i++) {
        const y = (height / 4) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      
      // Vertical grid lines
      for (let i = 0; i <= 8; i++) {
        const x = (width / 8) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
    }

    // Draw frequency bars
    if (type === 'frequency' || type === 'both') {
      const barWidth = width / barCount;
      const maxBarHeight = height * 0.8;
      
      for (let i = 0; i < barCount; i++) {
        const barHeight = (frequencyDataRef.current[i] / 255) * maxBarHeight;
        const x = i * barWidth;
        const y = height - barHeight;
        
        // Create gradient for bars
        const gradient = ctx.createLinearGradient(0, y, 0, height);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, `${color}80`);
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth - 1, barHeight);
      }
    }

    // Draw waveform
    if (type === 'waveform' || type === 'both') {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      const sliceWidth = width / barCount;
      let x = 0;
      
      for (let i = 0; i < barCount; i++) {
        const v = waveformDataRef.current[i] / 128.0;
        const y = (v * height) / 2;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        
        x += sliceWidth;
      }
      
      ctx.stroke();
    }

    // Draw labels
    if (showLabels) {
      ctx.fillStyle = 'hsl(var(--muted-foreground))';
      ctx.font = '12px system-ui';
      ctx.textAlign = 'center';
      
      // Frequency labels
      if (type === 'frequency' || type === 'both') {
        const frequencies = ['20Hz', '100Hz', '1kHz', '10kHz', '20kHz'];
        const positions = [0, 0.25, 0.5, 0.75, 1];
        
        positions.forEach((pos, index) => {
          const x = pos * width;
          ctx.fillText(frequencies[index], x, height - 5);
        });
      }
      
      // Waveform labels
      if (type === 'waveform' || type === 'both') {
        ctx.fillText('Amplitude', width / 2, 15);
      }
    }

    // Continue animation
    animationFrameRef.current = requestAnimationFrame(draw);
  }, [analyser, type, width, height, barCount, color, backgroundColor, showGrid, showLabels, onDataUpdate]);

  // Start/stop animation based on analyser availability
  useEffect(() => {
    if (analyser) {
      draw();
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [analyser, draw]);

  return (
    <div className={cn('audio-visualizer', className)}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full h-full"
        style={{ maxWidth: '100%', height: 'auto' }}
      />
    </div>
  );
}

// VU Meter component
export interface VUMeterProps {
  level: number; // 0-1
  width?: number;
  height?: number;
  segments?: number;
  className?: string;
}

export function VUMeter({
  level,
  width = 200,
  height = 20,
  segments = 20,
  className,
}: VUMeterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    const segmentWidth = width / segments;
    const activeSegments = Math.floor(level * segments);

    for (let i = 0; i < segments; i++) {
      const x = i * segmentWidth;
      const isActive = i < activeSegments;
      const segmentLevel = i / segments;

      // Color based on level
      let color: string;
      if (segmentLevel < 0.6) {
        color = 'hsl(var(--vu-green))';
      } else if (segmentLevel < 0.8) {
        color = 'hsl(var(--vu-yellow))';
      } else {
        color = 'hsl(var(--vu-red))';
      }

      ctx.fillStyle = isActive ? color : 'hsl(var(--muted))';
      ctx.fillRect(x, 0, segmentWidth - 1, height);
    }
  }, [level, width, height, segments]);

  return (
    <div className={cn('vu-meter', className)}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full h-full"
      />
    </div>
  );
}

// Spectrum analyzer component
export interface SpectrumAnalyzerProps {
  analyser: AnalyserNode | null;
  width?: number;
  height?: number;
  className?: string;
}

export function SpectrumAnalyzer({
  analyser,
  width = 400,
  height = 200,
  className,
}: SpectrumAnalyzerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const dataRef = useRef<Uint8Array>(new Uint8Array(analyser?.frequencyBinCount || 1024));

  const draw = useCallback(() => {
    if (!analyser || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(dataArray);
    dataRef.current = dataArray;

    // Clear canvas
    ctx.fillStyle = 'hsl(var(--background))';
    ctx.fillRect(0, 0, width, height);

    // Draw spectrum
    const barWidth = width / dataRef.current.length;
    const maxBarHeight = height * 0.9;

    for (let i = 0; i < dataRef.current.length; i++) {
      const barHeight = (dataRef.current[i] / 255) * maxBarHeight;
      const x = i * barWidth;
      const y = height - barHeight;

      // Color based on frequency
      const hue = (i / dataRef.current.length) * 240; // Blue to red
      ctx.fillStyle = `hsl(${hue}, 70%, 50%)`;
      ctx.fillRect(x, y, barWidth - 1, barHeight);
    }

    animationFrameRef.current = requestAnimationFrame(draw);
  }, [analyser, width, height]);

  useEffect(() => {
    if (analyser) {
      draw();
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [analyser, draw]);

  return (
    <div className={cn('spectrum-analyzer', className)}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full h-full"
      />
    </div>
  );
}
