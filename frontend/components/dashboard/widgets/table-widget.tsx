'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardWidget } from '@/lib/types';
import { dashboardApi } from '@/lib/api/dashboard';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface TableWidgetProps {
  widget: DashboardWidget;
}

export function TableWidget({ widget }: TableWidgetProps) {
  const [data, setData] = useState<any[]>([]);
  const [columns, setColumns] = useState<string[]>(widget.config?.columns || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (widget.config?.dataSource) {
        setLoading(true);
        try {
          const response = await dashboardApi.getWidgetData(widget.id);
          if (response.data && Array.isArray(response.data)) {
            const maxRows = widget.config?.maxRows || 10;
            setData(response.data.slice(0, maxRows));
            
            // Auto-detect columns if not provided
            if (!columns.length && response.data.length > 0) {
              setColumns(Object.keys(response.data[0]));
            }
          }
        } catch (error) {
          console.error('Error fetching table data:', error);
          setData([]);
        } finally {
          setLoading(false);
        }
      } else if (widget.config?.items) {
        // Static data from config
        setData(widget.config.items);
      }
    };

    fetchData();
  }, [widget.id, widget.config?.dataSource, widget.config?.columns]);

  const formatValue = (value: any, column: string): string => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'object') {
      if (value instanceof Date) {
        return new Date(value).toLocaleDateString();
      }
      return JSON.stringify(value);
    }
    // Format currency amounts
    if (column === 'amount' && typeof value === 'number') {
      return value.toLocaleString();
    }
    // Format month/year
    if (column === 'monthYear') {
      return String(value);
    }
    return String(value);
  };

  if (loading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="text-base">{widget.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-48">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data.length) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="text-base">{widget.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-48 text-muted-foreground">
            <p className="text-sm">No data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">{widget.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((col) => (
                  <TableHead key={col} className="capitalize">
                    {col.replace(/([A-Z])/g, ' $1').trim()}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row, index) => (
                <TableRow key={row.id || index}>
                  {columns.map((col) => {
                    // Handle case-insensitive column matching
                    const value = row[col] || row[col.toLowerCase()] || row[col.charAt(0).toUpperCase() + col.slice(1)];
                    return (
                      <TableCell key={col} className="text-sm">
                        {formatValue(value, col)}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

