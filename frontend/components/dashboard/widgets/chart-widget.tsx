'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardWidget } from '@/lib/types';
import { dashboardApi } from '@/lib/api/dashboard';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface ChartWidgetProps {
  widget: DashboardWidget;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316', '#84CC16'];

export function ChartWidget({ widget }: ChartWidgetProps) {
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const chartType = widget.config?.chartType || 'bar';

  useEffect(() => {
    const fetchData = async () => {
      if (widget.config?.dataSource) {
        setLoading(true);
        try {
          const response = await dashboardApi.getWidgetData(widget.id);
          if (response.data) {
            if (response.data.labels && response.data.data) {
              // Chart format with labels and data
              const formatted = response.data.labels.map((label: string, index: number) => ({
                name: label,
                value: response.data.data[index],
              }));
              setChartData(formatted);
            } else if (Array.isArray(response.data)) {
              // Array of objects - format based on dataSource
              if (widget.config.dataSource === 'deals') {
                const stageCounts = response.data.reduce((acc: any, deal: any) => {
                  acc[deal.stage] = (acc[deal.stage] || 0) + 1;
                  return acc;
                }, {});
                setChartData(
                  Object.entries(stageCounts).map(([name, value]) => ({ name, value }))
                );
              } else if (widget.config.dataSource === 'leads') {
                const statusCounts = response.data.reduce((acc: any, lead: any) => {
                  acc[lead.status] = (acc[lead.status] || 0) + 1;
                  return acc;
                }, {});
                setChartData(
                  Object.entries(statusCounts).map(([name, value]) => ({ name, value }))
                );
              } else {
                setChartData(response.data);
              }
            } else {
              setChartData([]);
            }
          }
        } catch (error) {
          console.error('Error fetching chart data:', error);
          setChartData([]);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchData();
  }, [widget.id, widget.config?.dataSource, widget.config?.chartType]);

  const renderChart = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      );
    }

    if (chartData.length === 0) {
      return (
        <div className="flex items-center justify-center h-48 text-muted-foreground">
          <p className="text-sm">No data available</p>
        </div>
      );
    }

    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={Math.min(250, Math.max(200, chartData.length * 40))}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={Math.min(250, Math.max(200, chartData.length * 40))}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer width="100%" height={Math.min(250, Math.max(200, chartData.length * 40))}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="value" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={Math.min(250, Math.max(200, chartData.length * 30))}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry: any) => {
                  const name = entry.name || '';
                  const percent = entry.percent || 0;
                  return `${name} ${(percent * 100).toFixed(0)}%`;
                }}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return (
          <div className="flex items-center justify-center h-48 text-muted-foreground">
            <p className="text-sm">Unsupported chart type: {chartType}</p>
          </div>
        );
    }
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">{widget.title}</CardTitle>
        {widget.config?.description && (
          <p className="text-xs text-muted-foreground mt-1">{widget.config.description}</p>
        )}
      </CardHeader>
      <CardContent>
        <div className="max-h-[400px] overflow-y-auto overflow-x-auto -mx-1 px-1">
          {renderChart()}
        </div>
      </CardContent>
    </Card>
  );
}

