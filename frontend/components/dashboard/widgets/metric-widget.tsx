'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardWidget } from '@/lib/types';
import { dashboardApi } from '@/lib/api/dashboard';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface MetricWidgetProps {
  widget: DashboardWidget;
}

export function MetricWidget({ widget }: MetricWidgetProps) {
  const [value, setValue] = useState<string | number>(widget.config?.value || '0');
  const [loading, setLoading] = useState(false);
  const [description, setDescription] = useState(widget.config?.description || '');

  useEffect(() => {
    const fetchData = async () => {
      if (widget.config?.dataSource) {
        setLoading(true);
        try {
          const response = await dashboardApi.getWidgetData(widget.id);
          if (response.data) {
            if (Array.isArray(response.data)) {
              setValue(response.data.length);
            } else if (typeof response.data === 'object' && response.data.total !== undefined) {
              setValue(response.data.total);
            } else if (typeof response.data === 'number') {
              setValue(response.data);
            }
          }
        } catch (error) {
          console.error('Error fetching metric data:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchData();
  }, [widget.id, widget.config?.dataSource]);

  const color = widget.config?.color || '#3B82F6';
  const icon = widget.config?.icon || null;

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{widget.title}</CardTitle>
        {icon && <div style={{ color }}>{icon}</div>}
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center h-12">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <div className="text-2xl font-bold" style={{ color }}>
              {typeof value === 'number' ? value.toLocaleString() : value}
            </div>
            {description && (
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

