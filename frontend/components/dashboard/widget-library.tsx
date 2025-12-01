'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DashboardWidget } from '@/lib/types';
import { dashboardApi } from '@/lib/api/dashboard';
import toast from 'react-hot-toast';
import { Plus, Search, BarChart3, TrendingUp, Table, List, Activity } from 'lucide-react';
import { Loader2 } from 'lucide-react';

interface WidgetLibraryProps {
  dashboardId: string;
  existingWidgets: DashboardWidget[];
  onWidgetAdd: (widget: DashboardWidget) => void;
}

export function WidgetLibrary({ dashboardId, existingWidgets, onWidgetAdd }: WidgetLibraryProps) {
  const [availableWidgets, setAvailableWidgets] = useState<Array<DashboardWidget & { templateId?: string; templateName?: string }>>([]);
  const [filteredWidgets, setFilteredWidgets] = useState<Array<DashboardWidget & { templateId?: string; templateName?: string }>>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [addingWidgetId, setAddingWidgetId] = useState<string | null>(null);

  useEffect(() => {
    fetchAvailableWidgets();
  }, []);

  useEffect(() => {
    filterWidgets();
  }, [searchQuery, availableWidgets, existingWidgets]);

  const fetchAvailableWidgets = async () => {
    try {
      setLoading(true);
      const response = await dashboardApi.getAvailableWidgets();
      if (response.data) {
        setAvailableWidgets(response.data);
      }
    } catch (error: any) {
      console.error('Failed to fetch available widgets:', error);
      toast.error('Failed to load available widgets');
    } finally {
      setLoading(false);
    }
  };

  const filterWidgets = () => {
    const existingTitles = new Set(existingWidgets.map((w) => `${w.title}-${w.type}`));
    let filtered = availableWidgets.filter(
      (widget) => !existingTitles.has(`${widget.title}-${widget.type}`)
    );

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (widget) =>
          widget.title.toLowerCase().includes(query) ||
          widget.type.toLowerCase().includes(query) ||
          (widget.templateName && widget.templateName.toLowerCase().includes(query))
      );
    }

    setFilteredWidgets(filtered);
  };

  const handleAddWidget = async (widget: DashboardWidget & { templateId?: string; templateName?: string }) => {
    try {
      setAddingWidgetId(widget.id);
      const response = await dashboardApi.addWidgetFromTemplate(
        dashboardId,
        widget.id,
        widget.position,
        widget.size
      );
      if (response.data) {
        toast.success(`Added "${widget.title}" to dashboard`);
        onWidgetAdd(response.data);
        // Remove from available list
        setAvailableWidgets((prev) => prev.filter((w) => w.id !== widget.id));
      }
    } catch (error: any) {
      console.error('Failed to add widget:', error);
      toast.error(error?.response?.data?.message || 'Failed to add widget');
    } finally {
      setAddingWidgetId(null);
    }
  };

  const getWidgetIcon = (type: string) => {
    switch (type) {
      case 'metric':
        return <TrendingUp className="h-4 w-4" />;
      case 'kpi':
        return <TrendingUp className="h-4 w-4" />;
      case 'chart':
        return <BarChart3 className="h-4 w-4" />;
      case 'table':
        return <Table className="h-4 w-4" />;
      case 'list':
        return <List className="h-4 w-4" />;
      case 'activity':
        return <Activity className="h-4 w-4" />;
      default:
        return <BarChart3 className="h-4 w-4" />;
    }
  };

  const getWidgetTypeColor = (type: string) => {
    switch (type) {
      case 'metric':
        return 'bg-blue-100 text-blue-800';
      case 'kpi':
        return 'bg-green-100 text-green-800';
      case 'chart':
        return 'bg-purple-100 text-purple-800';
      case 'table':
        return 'bg-orange-100 text-orange-800';
      case 'list':
        return 'bg-pink-100 text-pink-800';
      case 'activity':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search widgets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {filteredWidgets.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <p className="text-sm">
            {searchQuery ? 'No widgets found matching your search' : 'No available widgets'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto">
          {filteredWidgets.map((widget) => (
            <Card key={widget.id} className="hover:shadow-md transition-shadow flex flex-col h-full">
              <CardHeader className="pb-3 shrink-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 flex-1 min-w-0">
                    <div className={`p-2 rounded shrink-0 ${getWidgetTypeColor(widget.type)}`}>
                      {getWidgetIcon(widget.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-sm font-medium wrap-break-word">{widget.title}</CardTitle>
                      {widget.templateName && (
                        <p className="text-xs text-muted-foreground mt-0.5 wrap-break-word">
                          From: {widget.templateName}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-xs capitalize shrink-0 whitespace-nowrap">
                    {widget.type}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0 flex-1 flex flex-col min-h-0">
                {widget.config?.description && (
                  <p className="text-xs text-muted-foreground mb-3 wrap-break-word line-clamp-3">
                    {widget.config.description}
                  </p>
                )}
                <Button
                  size="sm"
                  className="w-full mt-auto shrink-0"
                  onClick={() => handleAddWidget(widget)}
                  disabled={addingWidgetId === widget.id}
                >
                  {addingWidgetId === widget.id ? (
                    <>
                      <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus className="h-3 w-3 mr-2" />
                      Add to Dashboard
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

