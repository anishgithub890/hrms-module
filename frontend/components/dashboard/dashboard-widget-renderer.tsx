'use client';

import { DashboardWidget } from '@/lib/types';
import { MetricWidget } from './widgets/metric-widget';
import { KPIWidget } from './widgets/kpi-widget';
import { ChartWidget } from './widgets/chart-widget';
import { TableWidget } from './widgets/table-widget';
import { ListWidget } from './widgets/list-widget';
import { ActivityWidget } from './widgets/activity-widget';

interface DashboardWidgetRendererProps {
  widget: DashboardWidget;
}

export function DashboardWidgetRenderer({ widget }: DashboardWidgetRendererProps) {
  switch (widget.type) {
    case 'metric':
      return <MetricWidget widget={widget} />;
    case 'kpi':
      return <KPIWidget widget={widget} />;
    case 'chart':
      return <ChartWidget widget={widget} />;
    case 'table':
      return <TableWidget widget={widget} />;
    case 'list':
      return <ListWidget widget={widget} />;
    case 'activity':
      return <ActivityWidget widget={widget} />;
    default:
      return (
        <div className="h-full p-4 text-sm text-muted-foreground">
          Unknown widget type: {widget.type}
        </div>
      );
  }
}

