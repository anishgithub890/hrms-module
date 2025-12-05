'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export type FilterFieldType =
  | 'text'
  | 'select'
  | 'multiselect'
  | 'date'
  | 'daterange'
  | 'number'
  | 'numberrange'
  | 'boolean';

export interface FilterOption {
  label: string;
  value: string | number;
}

export interface FilterField {
  key: string;
  label: string;
  type: FilterFieldType;
  placeholder?: string;
  options?: FilterOption[];
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}

export interface FilterValues {
  [key: string]: string | number | boolean | Date | Date[] | (string | number)[] | null | undefined;
}

interface AdvancedFilterProps {
  fields: FilterField[];
  values: FilterValues;
  onChange: (values: FilterValues) => void;
  onClear?: () => void;
  onSubmit?: (values: FilterValues) => void;
  className?: string;
  defaultExpanded?: boolean;
  showClearButton?: boolean;
  showActiveFilters?: boolean;
  showSubmitButton?: boolean;
  submitButtonText?: string;
}

export function AdvancedFilter({
  fields,
  values,
  onChange,
  onClear,
  onSubmit,
  className,
  defaultExpanded = false,
  showClearButton = true,
  showActiveFilters = true,
  showSubmitButton = true,
  submitButtonText = 'Apply Filters',
}: AdvancedFilterProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [datePopoverOpen, setDatePopoverOpen] = useState<Record<string, boolean>>({});
  const [localValues, setLocalValues] = useState<FilterValues>(values);

  // Sync local values with prop values when they change externally
  useEffect(() => {
    setLocalValues(values);
  }, [values]);

  const updateFilter = (key: string, value: any) => {
    const newValues = {
      ...localValues,
      [key]: value,
    };
    setLocalValues(newValues);
    // Only call onChange if onSubmit is not provided (immediate mode)
    if (!onSubmit) {
      onChange(newValues);
    }
  };

  const clearFilter = (key: string) => {
    const newValues = { ...localValues };
    delete newValues[key];
    setLocalValues(newValues);
    // Only call onChange if onSubmit is not provided (immediate mode)
    if (!onSubmit) {
      onChange(newValues);
    }
  };

  const clearAllFilters = () => {
    setLocalValues({});
    if (!onSubmit) {
      onChange({});
    }
    if (onClear) {
      onClear();
    }
  };

  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit(localValues);
    } else {
      onChange(localValues);
    }
  };

  const getActiveFiltersCount = () => {
    const valuesToCheck = onSubmit ? localValues : values;
    return Object.keys(valuesToCheck).filter((key) => {
      const value = valuesToCheck[key];
      if (value === null || value === undefined || value === '') return false;
      if (Array.isArray(value) && value.length === 0) return false;
      if (typeof value === 'object' && 'from' in value && 'to' in value) {
        return !!(value.from || value.to);
      }
      return true;
    }).length;
  };

  const getActiveFilters = () => {
    const valuesToCheck = onSubmit ? localValues : values;
    return fields.filter((field) => {
      const value = valuesToCheck[field.key];
      if (value === null || value === undefined || value === '') return false;
      if (Array.isArray(value) && value.length === 0) return false;
      if (typeof value === 'object' && 'from' in value && 'to' in value) {
        return !!(value.from || value.to);
      }
      return true;
    });
  };

  const renderFilterField = (field: FilterField) => {
    const value = localValues[field.key];

    switch (field.type) {
      case 'text':
        return (
          <div key={field.key} className="space-y-2">
            <Label htmlFor={field.key}>{field.label}</Label>
            <Input
              id={field.key}
              placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
              value={(value as string) || ''}
              onChange={(e) => updateFilter(field.key, e.target.value)}
            />
          </div>
        );

      case 'select':
        return (
          <div key={field.key} className="space-y-2">
            <Label htmlFor={field.key}>{field.label}</Label>
            <Select
              value={(value as string) || '__all__'}
              onValueChange={(val) => updateFilter(field.key, val === '__all__' ? null : val)}
              disabled={field.disabled}
            >
              <SelectTrigger id={field.key} disabled={field.disabled}>
                <SelectValue placeholder={field.placeholder || `Select ${field.label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">All</SelectItem>
                {field.options?.map((option) => (
                  <SelectItem key={String(option.value)} value={String(option.value)}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {field.disabled && (
              <p className="text-xs text-muted-foreground">
                {field.label} filter unavailable - insufficient permissions
              </p>
            )}
          </div>
        );

      case 'multiselect':
        const multiValue = (value as (string | number)[]) || [];
        return (
          <div key={field.key} className="space-y-2">
            <Label htmlFor={field.key}>{field.label}</Label>
            <Select
              value=""
              onValueChange={(val) => {
                const current = multiValue;
                if (current.includes(val)) {
                  updateFilter(field.key, current.filter((v) => v !== val));
                } else {
                  updateFilter(field.key, [...current, val]);
                }
              }}
            >
              <SelectTrigger id={field.key}>
                <SelectValue placeholder={field.placeholder || `Select ${field.label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map((option) => (
                  <SelectItem key={String(option.value)} value={String(option.value)}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {multiValue.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {multiValue.map((val) => {
                  const option = field.options?.find((opt) => String(opt.value) === String(val));
                  return (
                    <Badge key={String(val)} variant="secondary" className="gap-1">
                      {option?.label || val}
                      <button
                        type="button"
                        onClick={() => {
                          const current = multiValue;
                          updateFilter(field.key, current.filter((v) => v !== val));
                        }}
                        className="ml-1 hover:bg-destructive/20 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  );
                })}
              </div>
            )}
          </div>
        );

      case 'date':
        const dateValue = value as Date | undefined;
        return (
          <div key={field.key} className="space-y-2">
            <Label htmlFor={field.key}>{field.label}</Label>
            <Popover
              open={datePopoverOpen[field.key] || false}
              onOpenChange={(open) => setDatePopoverOpen({ ...datePopoverOpen, [field.key]: open })}
            >
              <PopoverTrigger asChild>
                <Button
                  id={field.key}
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !dateValue && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateValue ? format(dateValue, 'PPP') : <span>{field.placeholder || 'Pick a date'}</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dateValue}
                  onSelect={(date) => {
                    updateFilter(field.key, date || null);
                    setDatePopoverOpen({ ...datePopoverOpen, [field.key]: false });
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        );

      case 'daterange':
        const dateRangeValue = (value as { from?: Date; to?: Date }) || {};
        const rangeSelected = dateRangeValue.from && dateRangeValue.to 
          ? { from: dateRangeValue.from, to: dateRangeValue.to }
          : dateRangeValue.from 
          ? { from: dateRangeValue.from }
          : undefined;
        
        return (
          <div key={field.key} className="space-y-2">
            <Label htmlFor={field.key}>{field.label}</Label>
            <Popover
              open={datePopoverOpen[field.key] || false}
              onOpenChange={(open) => {
                // Only allow closing if both dates are selected or user explicitly closes
                const hasBothDates = dateRangeValue.from && dateRangeValue.to;
                if (!open && !hasBothDates && dateRangeValue.from) {
                  // Prevent closing if only start date is selected - keep it open for end date selection
                  return;
                }
                setDatePopoverOpen({ ...datePopoverOpen, [field.key]: open });
              }}
            >
              <PopoverTrigger asChild>
                <Button
                  id={field.key}
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !dateRangeValue.from && !dateRangeValue.to && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRangeValue.from && dateRangeValue.to ? (
                    <span>
                      {format(dateRangeValue.from, 'MMM dd, yyyy')} - {format(dateRangeValue.to, 'MMM dd, yyyy')}
                    </span>
                  ) : dateRangeValue.from ? (
                    <span>From {format(dateRangeValue.from, 'MMM dd, yyyy')}</span>
                  ) : dateRangeValue.to ? (
                    <span>Until {format(dateRangeValue.to, 'MMM dd, yyyy')}</span>
                  ) : (
                    <span>{field.placeholder || 'Pick a date range'}</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="range"
                  selected={rangeSelected}
                  onSelect={(range) => {
                    if (range?.from) {
                      const newRange: { from?: Date; to?: Date } = { from: range.from };
                      if (range.to) {
                        newRange.to = range.to;
                        // Close popover only when both dates are selected
                        setDatePopoverOpen({ ...datePopoverOpen, [field.key]: false });
                      }
                      updateFilter(field.key, newRange);
                    } else {
                      updateFilter(field.key, {});
                    }
                  }}
                  numberOfMonths={2}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        );

      case 'number':
        return (
          <div key={field.key} className="space-y-2">
            <Label htmlFor={field.key}>{field.label}</Label>
            <Input
              id={field.key}
              type="number"
              placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
              value={(value as number) || ''}
              onChange={(e) => updateFilter(field.key, e.target.value ? Number(e.target.value) : null)}
              min={field.min}
              max={field.max}
              step={field.step || 1}
            />
          </div>
        );

      case 'numberrange':
        const numberRangeValue = (value as { from?: number; to?: number }) || {};
        return (
          <div key={field.key} className="space-y-2">
            <Label>{field.label}</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={numberRangeValue.from || ''}
                onChange={(e) =>
                  updateFilter(field.key, {
                    ...numberRangeValue,
                    from: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                min={field.min}
                step={field.step || 1}
              />
              <Input
                type="number"
                placeholder="Max"
                value={numberRangeValue.to || ''}
                onChange={(e) =>
                  updateFilter(field.key, {
                    ...numberRangeValue,
                    to: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                max={field.max}
                step={field.step || 1}
              />
            </div>
          </div>
        );

      case 'boolean':
        return (
          <div key={field.key} className="space-y-2">
            <Label htmlFor={field.key}>{field.label}</Label>
            <Select
              value={value === undefined || value === null ? '__all__' : String(value)}
              onValueChange={(val) => {
                if (val === '__all__') {
                  updateFilter(field.key, null);
                } else {
                  updateFilter(field.key, val === 'true');
                }
              }}
            >
              <SelectTrigger id={field.key}>
                <SelectValue placeholder={field.placeholder || `Select ${field.label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">All</SelectItem>
                <SelectItem value="true">Yes</SelectItem>
                <SelectItem value="false">No</SelectItem>
              </SelectContent>
            </Select>
          </div>
        );

      default:
        return null;
    }
  };

  const activeFiltersCount = getActiveFiltersCount();
  const activeFilters = getActiveFilters();

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-2"
            >
              <Filter className="h-4 w-4" />
              <span>Advanced Filters</span>
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {activeFiltersCount}
                </Badge>
              )}
              {isExpanded ? (
                <ChevronUp className="h-4 w-4 ml-auto" />
              ) : (
                <ChevronDown className="h-4 w-4 ml-auto" />
              )}
            </Button>
            {showClearButton && activeFiltersCount > 0 && (
              <Button variant="outline" size="sm" onClick={clearAllFilters}>
                Clear All
              </Button>
            )}
          </div>

          {/* Active Filters Badges */}
          {showActiveFilters && activeFilters.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {activeFilters.map((field) => {
                const valuesToCheck = onSubmit ? localValues : values;
                const value = valuesToCheck[field.key];
                let displayValue = '';

                if (field.type === 'multiselect' && Array.isArray(value)) {
                  const selectedOptions = field.options?.filter((opt) =>
                    value.some((v) => String(v) === String(opt.value))
                  );
                  displayValue = selectedOptions?.map((opt) => opt.label).join(', ') || '';
                } else if (field.type === 'daterange' && typeof value === 'object' && value !== null) {
                  const range = value as { from?: Date; to?: Date };
                  if (range.from && range.to) {
                    const fromDate = range.from instanceof Date ? range.from : new Date(range.from);
                    const toDate = range.to instanceof Date ? range.to : new Date(range.to);
                    displayValue = `${format(fromDate, 'MMM dd, yyyy')} - ${format(toDate, 'MMM dd, yyyy')}`;
                  } else if (range.from) {
                    const fromDate = range.from instanceof Date ? range.from : new Date(range.from);
                    displayValue = `From ${format(fromDate, 'MMM dd, yyyy')}`;
                  } else if (range.to) {
                    const toDate = range.to instanceof Date ? range.to : new Date(range.to);
                    displayValue = `Until ${format(toDate, 'MMM dd, yyyy')}`;
                  }
                } else if (field.type === 'numberrange' && typeof value === 'object' && value !== null) {
                  const range = value as { from?: number; to?: number };
                  if (range.from !== undefined && range.to !== undefined) {
                    // Format numbers with proper formatting (add commas for large numbers, handle decimals)
                    const formatNumber = (num: number) => {
                      if (Number.isInteger(num)) {
                        return num.toLocaleString();
                      }
                      return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                    };
                    displayValue = `${formatNumber(range.from)} - ${formatNumber(range.to)}`;
                  } else if (range.from !== undefined) {
                    const formatNumber = (num: number) => {
                      if (Number.isInteger(num)) {
                        return num.toLocaleString();
                      }
                      return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                    };
                    displayValue = `Min: ${formatNumber(range.from)}`;
                  } else if (range.to !== undefined) {
                    const formatNumber = (num: number) => {
                      if (Number.isInteger(num)) {
                        return num.toLocaleString();
                      }
                      return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                    };
                    displayValue = `Max: ${formatNumber(range.to)}`;
                  }
                } else if (field.type === 'date' && value) {
                  let dateValue: Date;
                  if (value instanceof Date) {
                    dateValue = value;
                  } else if (typeof value === 'string' || typeof value === 'number') {
                    dateValue = new Date(value);
                  } else {
                    dateValue = new Date();
                  }
                  if (!isNaN(dateValue.getTime())) {
                    displayValue = format(dateValue, 'MMM dd, yyyy');
                  }
                } else if (field.type === 'select' || field.type === 'boolean') {
                  const option = field.options?.find((opt) => String(opt.value) === String(value));
                  displayValue = option?.label || String(value);
                } else if (value !== null && value !== undefined) {
                  displayValue = String(value);
                }

                // Only show badge if we have a valid display value
                if (!displayValue) return null;

                return (
                  <Badge key={field.key} variant="secondary" className="gap-1">
                    <span className="font-medium">{field.label}:</span>
                    <span>{displayValue}</span>
                    <button
                      type="button"
                      onClick={() => clearFilter(field.key)}
                      className="ml-1 hover:bg-destructive/20 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                );
              })}
            </div>
          )}

          {/* Filter Fields */}
          {isExpanded && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-4 border-t">
                {fields.map((field) => renderFilterField(field))}
              </div>
              {showSubmitButton && onSubmit && (
                <div className="flex justify-end gap-2 pt-4 border-t mt-4">
                  {/* <Button variant="outline" onClick={clearAllFilters}>
                    Clear All
                  </Button> */}
                  <Button onClick={handleSubmit}>
                    {submitButtonText}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

