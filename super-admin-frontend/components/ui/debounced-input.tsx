'use client';

import { useState, useEffect, useRef, InputHTMLAttributes } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface DebouncedInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value?: string;
  onChange: (value: string) => void;
  debounceMs?: number;
  className?: string;
}

/**
 * A debounced input component that delays calling onChange until the user stops typing.
 * Useful for search inputs and filters to reduce API calls.
 * 
 * @example
 * ```tsx
 * <DebouncedInput
 *   value={searchTerm}
 *   onChange={setSearchTerm}
 *   debounceMs={500}
 *   placeholder="Search..."
 * />
 * ```
 */
export function DebouncedInput({
  value: externalValue = '',
  onChange,
  debounceMs = 500,
  className,
  ...props
}: DebouncedInputProps) {
  const [internalValue, setInternalValue] = useState(externalValue);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sync internal value when external value changes (e.g., from clear/reset)
  useEffect(() => {
    setInternalValue(externalValue);
  }, [externalValue]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInternalValue(newValue);

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout to call onChange after debounce delay
    timeoutRef.current = setTimeout(() => {
      onChange(newValue);
    }, debounceMs);
  };

  return (
    <Input
      {...props}
      value={internalValue}
      onChange={handleChange}
      className={cn(className)}
    />
  );
}

