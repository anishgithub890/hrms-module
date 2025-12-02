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
            // Don't limit items - show all and allow scrolling
            // maxItems is used for backend query limit, not frontend display limit
            const formatted = response.data.map((item: any) => {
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
              } else if (widget.config.dataSource === 'hr_activities' || widget.config.dataSource === 'leave_requests') {
                // Handle HR activities (leave requests, attendance, etc.)
                if (item.title) {
                  // Already formatted by backend
                  const time = item.time instanceof Date 
                    ? format(item.time, 'MMM dd, yyyy')
                    : item.time 
                    ? format(new Date(item.time), 'MMM dd, yyyy')
                    : 'Recently';
                  return {
                    title: item.title,
                    time: time,
                    type: item.type || 'hr',
                  };
                }
                // Fallback for leave request objects
                if (item.employee && item.type) {
                  const leaveTypeMap: Record<string, string> = {
                    annual: 'Annual Leave',
                    medical_cert: 'Medical Leave (Certified)',
                    medical_non_cert: 'Medical Leave (Non-Certified)',
                    comp_off: 'Compensatory Off',
                    sick: 'Sick Leave',
                    casual: 'Casual Leave',
                    maternity: 'Maternity Leave',
                    paternity: 'Paternity Leave',
                    unpaid: 'Unpaid Leave',
                  };
                  const leaveType = leaveTypeMap[item.type] || item.type;
                  const statusText = item.status === 'pending' ? 'submitted' : item.status || 'submitted';
                  const time = item.startDate 
                    ? format(new Date(item.startDate), 'MMM dd, yyyy')
                    : 'Recently';
                  return {
                    title: `${item.employee} ${statusText} ${leaveType} (${item.days} day${item.days > 1 ? 's' : ''})`,
                    time: time,
                    type: 'leave_request',
                  };
                }
              } else if (item.title && item.time) {
                return {
                  title: item.title,
                  time: item.time instanceof Date 
                    ? format(item.time, 'MMM dd, yyyy')
                    : item.time,
                  type: item.type,
                };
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
          <div className="max-h-[400px] overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            {activities.map((activity, index) => (
              <div key={index} className="flex gap-3 text-sm pb-2 border-b border-border/40 last:border-0">
                <div className="w-1 h-auto bg-primary rounded shrink-0 min-h-[40px]" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium wrap-break-word">{activity.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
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

