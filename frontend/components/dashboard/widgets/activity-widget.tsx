'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardWidget } from '@/lib/types';
import { dashboardApi } from '@/lib/api/dashboard';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';

interface ActivityWidgetProps {
  widget: DashboardWidget;
}

interface Activity {
  title: string;
  time: string;
  type?: string;
}

export function ActivityWidget({ widget }: ActivityWidgetProps) {
  const [activities, setActivities] = useState<Activity[]>(widget.config?.activities || []);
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
                return {
                  title: `New lead: ${item.firstName} ${item.lastName}`,
                  time: format(new Date(item.createdAt), 'MMM dd, yyyy'),
                  type: 'lead',
                };
              } else if (widget.config.dataSource === 'deals') {
                return {
                  title: `Deal updated: ${item.title}`,
                  time: item.updatedAt ? format(new Date(item.updatedAt), 'MMM dd, yyyy') : 'Recently',
                  type: 'deal',
                };
              } else if (widget.config.dataSource === 'activities') {
                return {
                  title: item.subject || item.title,
                  time: item.dueDate ? format(new Date(item.dueDate), 'MMM dd, yyyy') : 'Recently',
                  type: item.type,
                };
              } else if (item.title && item.time) {
                return item;
              }
              return {
                title: JSON.stringify(item),
                time: 'Recently',
              };
            });
            setActivities(formatted);
          }
        } catch (error) {
          console.error('Error fetching activity data:', error);
          setActivities([]);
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
        ) : activities.length > 0 ? (
          <div className="space-y-3">
            {activities.map((activity, index) => (
              <div key={index} className="flex gap-3 text-sm">
                <div className="w-1 h-full bg-primary rounded shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{activity.title}</p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No recent activity</p>
        )}
      </CardContent>
    </Card>
  );
}

