"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export interface URLParamConfig {
  key: string;
  defaultValue: string;
  validator?: (value: string) => boolean;
  transformer?: {
    encode: (value: any) => string;
    decode: (value: string) => any;
  };
}

export function useURLParams<T extends Record<string, any>>(
  paramConfig: Record<keyof T, URLParamConfig>
): {
  params: T;
  updateParam: <K extends keyof T>(key: K, value: T[K]) => void;
  updateParams: (updates: Partial<T>) => void;
  resetParams: () => void;
  isReady: boolean;
} {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isReady, setIsReady] = useState(false);

  // Initialize params with default values
  const [params, setParams] = useState<T>(() => {
    const initialParams = {} as T;
    
    for (const [key, config] of Object.entries(paramConfig) as [keyof T, URLParamConfig][]) {
      const urlValue = searchParams.get(config.key);
      
      if (urlValue !== null) {
        // Validate URL value
        if (config.validator && !config.validator(urlValue)) {
          initialParams[key as keyof T] = config.defaultValue as T[keyof T];
        } else {
          // Transform URL value
          const decodedValue = config.transformer?.decode 
            ? config.transformer.decode(urlValue)
            : urlValue;
          initialParams[key as keyof T] = decodedValue as T[keyof T];
        }
      } else {
        initialParams[key as keyof T] = config.defaultValue as T[keyof T];
      }
    }
    
    return initialParams;
  });

  // Update URL when params change
  const updateURL = useCallback((newParams: T) => {
    const url = new URL(window.location.href);
    
    for (const [key, config] of Object.entries(paramConfig) as [keyof T, URLParamConfig][]) {
      const value = newParams[key as keyof T];
      
      if (value !== undefined && value !== null) {
        const encodedValue = config.transformer?.encode 
          ? config.transformer.encode(value)
          : String(value);
        
        if (encodedValue !== config.defaultValue) {
          url.searchParams.set(config.key, encodedValue);
        } else {
          url.searchParams.delete(config.key);
        }
      } else {
        url.searchParams.delete(config.key);
      }
    }
    
    // Update URL without causing a page reload
    const newUrl = url.pathname + url.search;
    router.replace(newUrl, { scroll: false });
  }, [paramConfig, router]);

  // Update a single parameter
  const updateParam = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    const newParams = { ...params, [key]: value };
    setParams(newParams);
    updateURL(newParams);
  }, [params, updateURL]);

  // Update multiple parameters
  const updateParams = useCallback((updates: Partial<T>) => {
    const newParams = { ...params, ...updates };
    setParams(newParams);
    updateURL(newParams);
  }, [params, updateURL]);

  // Reset all parameters to default values
  const resetParams = useCallback(() => {
    const defaultParams = {} as T;
    
    for (const [key, config] of Object.entries(paramConfig) as [keyof T, URLParamConfig][]) {
      defaultParams[key as keyof T] = config.defaultValue as T[keyof T];
    }
    
    setParams(defaultParams);
    updateURL(defaultParams);
  }, [paramConfig, updateURL]);

  // Sync with URL changes (e.g., browser back/forward)
  useEffect(() => {
    const newParams = {} as T;
    let hasChanges = false;
    
    for (const [key, config] of Object.entries(paramConfig) as [keyof T, URLParamConfig][]) {
      const urlValue = searchParams.get(config.key);
      
      if (urlValue !== null) {
        if (config.validator && !config.validator(urlValue)) {
          newParams[key as keyof T] = config.defaultValue as T[keyof T];
          hasChanges = true;
        } else {
          const decodedValue = config.transformer?.decode 
            ? config.transformer.decode(urlValue)
            : urlValue;
          newParams[key as keyof T] = decodedValue as T[keyof T];
          hasChanges = hasChanges || decodedValue !== params[key as keyof T];
        }
      } else {
        newParams[key as keyof T] = config.defaultValue as T[keyof T];
        hasChanges = hasChanges || config.defaultValue !== params[key as keyof T];
      }
    }
    
    if (hasChanges) {
      setParams(newParams);
    }
    
    setIsReady(true);
  }, [searchParams, paramConfig, params]);

  return {
    params,
    updateParam,
    updateParams,
    resetParams,
    isReady,
  };
}

// Common URL parameter configurations
export const commonParamConfigs = {
  // String parameters
  string: (key: string, defaultValue: string = '') => ({
    key,
    defaultValue,
  }),

  // Number parameters
  number: (key: string, defaultValue: number = 0, min?: number, max?: number) => ({
    key,
    defaultValue: String(defaultValue),
    validator: (value: string) => {
      const num = Number(value);
      return !isNaN(num) && 
        (min === undefined || num >= min) && 
        (max === undefined || num <= max);
    },
    transformer: {
      encode: (value: number) => String(value),
      decode: (value: string) => Number(value),
    },
  }),

  // Boolean parameters
  boolean: (key: string, defaultValue: boolean = false) => ({
    key,
    defaultValue: String(defaultValue),
    transformer: {
      encode: (value: boolean) => String(value),
      decode: (value: string) => value === 'true',
    },
  }),

  // Array parameters (comma-separated)
  array: (key: string, defaultValue: string[] = []) => ({
    key,
    defaultValue: defaultValue.join(','),
    transformer: {
      encode: (value: string[]) => value.join(','),
      decode: (value: string) => value ? value.split(',') : [],
    },
  }),

  // JSON parameters
  json: (key: string, defaultValue: any = {}) => ({
    key,
    defaultValue: JSON.stringify(defaultValue),
    validator: (value: string) => {
      try {
        JSON.parse(value);
        return true;
      } catch {
        return false;
      }
    },
    transformer: {
      encode: (value: any) => JSON.stringify(value),
      decode: (value: string) => JSON.parse(value),
    },
  }),
};
