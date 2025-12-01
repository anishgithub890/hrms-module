'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardWidget } from '@/lib/types';
import { dashboardApi } from '@/lib/api/dashboard';
import { useEffect, useState, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { useRealtime } from '@/lib/contexts/realtime-context';

interface MetricWidgetProps {
  widget: DashboardWidget;
}

export function MetricWidget({ widget }: MetricWidgetProps) {
  const [value, setValue] = useState<string | number>(widget.config?.value || '0');
  const [loading, setLoading] = useState(false);
  const [description, setDescription] = useState(widget.config?.description || '');
  const { subscribe, unsubscribe } = useRealtime();

  const fetchData = useCallback(async () => {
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
  }, [widget.id, widget.config?.dataSource]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Subscribe to real-time updates based on dataSource
  useEffect(() => {
    if (!widget.config?.dataSource) return;

    const eventTypes: string[] = [];
    
    // Map dataSource to relevant webhook events
    switch (widget.config.dataSource) {
      case 'deals':
        eventTypes.push('deal.created', 'deal.updated', 'deal.deleted', 'deal.won', 'deal.lost');
        break;
      case 'leads':
        eventTypes.push('lead.created', 'lead.updated', 'lead.deleted', 'lead.converted');
        break;
      case 'accounts':
        eventTypes.push('account.created', 'account.updated', 'account.deleted');
        break;
      case 'contacts':
        eventTypes.push('contact.created', 'contact.updated', 'contact.deleted');
        break;
      case 'employees':
        eventTypes.push('employee.created', 'employee.updated', 'employee.deleted');
        break;
      case 'payrolls':
        eventTypes.push('payroll.created', 'payroll.updated', 'payroll.deleted');
        break;
      case 'leave_requests':
        eventTypes.push('leave_request.created', 'leave_request.updated', 'leave_request.approved', 'leave_request.rejected');
        break;
      case 'attendances':
        eventTypes.push('attendance.created', 'attendance.updated', 'attendance.deleted');
        break;
    }

    // Subscribe to all relevant events
    eventTypes.forEach((eventType) => {
      subscribe(eventType, fetchData);
    });

    // Cleanup subscriptions on unmount
    return () => {
      eventTypes.forEach((eventType) => {
        unsubscribe(eventType, fetchData);
      });
    };
  }, [widget.config?.dataSource, subscribe, unsubscribe, fetchData]);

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

