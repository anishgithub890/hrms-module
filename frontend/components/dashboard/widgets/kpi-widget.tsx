'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardWidget } from '@/lib/types';
import { dashboardApi } from '@/lib/api/dashboard';
import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Loader2 } from 'lucide-react';

interface KPIWidgetProps {
  widget: DashboardWidget;
}

export function KPIWidget({ widget }: KPIWidgetProps) {
  const [value, setValue] = useState<string | number>(widget.config?.value || '0');
  const [change, setChange] = useState<number>(widget.config?.change || 0);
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
              // Calculate change if we have previous period data
              // For now, use config change or 0
            } else if (typeof response.data === 'object' && response.data.total !== undefined) {
              setValue(response.data.total);
            } else if (typeof response.data === 'number') {
              setValue(response.data);
            }
          }
        } catch (error) {
          console.error('Error fetching KPI data:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchData();
  }, [widget.id, widget.config?.dataSource]);

  const isPositive = change >= 0;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">{widget.title}</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center h-20">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <div className="text-3xl font-bold">
              {typeof value === 'number' 
                ? (widget.title?.toLowerCase().includes('rate') || widget.title?.toLowerCase().includes('percentage'))
                  ? `${value}%`
                  : value.toLocaleString()
                : value}
            </div>
            {change !== 0 && (
              <div className={`flex items-center gap-1 mt-2 text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {isPositive ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
                <span>
                  {isPositive ? '+' : ''}
                  {change}% from last period
                </span>
              </div>
            )}
            {description && (
              <p className="text-xs text-muted-foreground mt-2">{description}</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

