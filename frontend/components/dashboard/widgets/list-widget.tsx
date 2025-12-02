'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardWidget } from '@/lib/types';
import { dashboardApi } from '@/lib/api/dashboard';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface ListWidgetProps {
  widget: DashboardWidget;
}

export function ListWidget({ widget }: ListWidgetProps) {
  const [items, setItems] = useState<string[]>(widget.config?.items || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (widget.config?.dataSource) {
        setLoading(true);
        try {
          const response = await dashboardApi.getWidgetData(widget.id);
          if (response.data && Array.isArray(response.data)) {
            const maxItems = widget.config?.maxItems || 5;
            const formatted = response.data.slice(0, maxItems).map((item: any) => {
              // Format based on dataSource
              if (widget.config.dataSource === 'leads') {
                return `${item.firstName} ${item.lastName} - ${item.companyName || item.email}`;
              } else if (widget.config.dataSource === 'deals') {
                return `${item.title} - ${item.value} ${item.currency || 'AED'}`;
              } else if (widget.config.dataSource === 'contacts') {
                return `${item.firstName} ${item.lastName} - ${item.companyName || item.email}`;
              } else if (widget.config.dataSource === 'employees') {
                return `${item.firstName} ${item.lastName} - ${item.department?.name || ''}`;
              } else if (typeof item === 'string') {
                return item;
              } else if (item.name) {
                return item.name;
              } else if (item.title) {
                return item.title;
              }
              return JSON.stringify(item);
            });
            setItems(formatted);
          }
        } catch (error) {
          console.error('Error fetching list data:', error);
          setItems([]);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchData();
  }, [widget.id, widget.config?.dataSource, widget.config?.maxItems]);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">{widget.title}</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        ) : items.length > 0 ? (
          <div className="max-h-[400px] overflow-y-auto space-y-2 pr-2">
            {items.map((item, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                <span className="truncate">{item}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No items</p>
        )}
      </CardContent>
    </Card>
  );
}

