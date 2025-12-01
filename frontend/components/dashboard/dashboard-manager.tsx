'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Dashboard } from '@/lib/types';
import { dashboardApi } from '@/lib/api/dashboard';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit, Star, StarOff, Layout } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface DashboardManagerProps {
  onDashboardSelect: (dashboard: Dashboard) => void;
  selectedDashboard: Dashboard | null;
}

export function DashboardManager({
  onDashboardSelect,
  selectedDashboard,
}: DashboardManagerProps) {
  const { user } = useAuth();
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedDashboardToDelete, setSelectedDashboardToDelete] = useState<Dashboard | null>(null);
  const [dashboardForm, setDashboardForm] = useState({
    name: '',
    description: '',
  });
  const [editingDashboard, setEditingDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<Dashboard[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  const isCompanyAdmin = user?.isCompanyAdmin || user?.isSuperAdmin;
  const isSuperAdmin = user?.isSuperAdmin;

  useEffect(() => {
    fetchDashboards();
    if (isCompanyAdmin) {
      fetchTemplates();
    }
  }, [isCompanyAdmin]);

  const fetchDashboards = async () => {
    try {
      setLoading(true);
      const response = await dashboardApi.getDashboards();
      if (response.data) {
        setDashboards(response.data);
      }
    } catch (error: any) {
      console.error('Failed to fetch dashboards:', error);
      toast.error('Failed to load dashboards');
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      setLoadingTemplates(true);
      const response = await dashboardApi.getTemplates();
      if (response.data) {
        setTemplates(response.data);
      }
    } catch (error: any) {
      console.error('Failed to fetch templates:', error);
      toast.error('Failed to load dashboard templates');
    } finally {
      setLoadingTemplates(false);
    }
  };

  const handleSelectTemplate = async (template: Dashboard) => {
    try {
      const response = await dashboardApi.selectTemplate(template.id);
      if (response.data) {
        toast.success('Dashboard template added successfully');
        fetchDashboards();
        // Select the newly created dashboard
        onDashboardSelect(response.data);
      }
    } catch (error: any) {
      console.error('Failed to select template:', error);
      toast.error(error.response?.data?.message || 'Failed to add dashboard template');
    }
  };

  const handleCreateDashboard = () => {
    setEditingDashboard(null);
    setDashboardForm({ name: '', description: '' });
    setIsDialogOpen(true);
  };

  const handleEditDashboard = (dashboard: Dashboard) => {
    setEditingDashboard(dashboard);
    setDashboardForm({
      name: dashboard.name,
      description: dashboard.description || '',
    });
    setIsDialogOpen(true);
  };

  const handleSaveDashboard = async () => {
    try {
      if (editingDashboard) {
        await dashboardApi.updateDashboard(editingDashboard.id, dashboardForm);
        toast.success('Dashboard updated successfully');
      } else {
        const response = await dashboardApi.createDashboard(dashboardForm);
        if (response.data) {
          toast.success('Dashboard created successfully');
          // If this is the first dashboard, set it as default
          if (dashboards.length === 0 && response.data) {
            await dashboardApi.setDefaultDashboard(response.data.id);
          }
        }
      }
      setIsDialogOpen(false);
      fetchDashboards();
    } catch (error: any) {
      console.error('Failed to save dashboard:', error);
      toast.error(error.response?.data?.message || 'Failed to save dashboard');
    }
  };

  const handleDeleteDashboard = async () => {
    if (!selectedDashboardToDelete) return;

    try {
      await dashboardApi.deleteDashboard(selectedDashboardToDelete.id);
      toast.success('Dashboard deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedDashboardToDelete(null);
      
      // If deleted dashboard was selected, clear selection
      if (selectedDashboard?.id === selectedDashboardToDelete.id) {
        onDashboardSelect(null as any);
      }
      
      fetchDashboards();
    } catch (error: any) {
      console.error('Failed to delete dashboard:', error);
      toast.error(error.response?.data?.message || 'Failed to delete dashboard');
    }
  };

  const handleSetDefault = async (dashboard: Dashboard) => {
    try {
      await dashboardApi.setDefaultDashboard(dashboard.id);
      toast.success('Default dashboard updated');
      fetchDashboards();
    } catch (error: any) {
      console.error('Failed to set default dashboard:', error);
      toast.error(error.response?.data?.message || 'Failed to set default dashboard');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-muted-foreground">Loading dashboards...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Tabs defaultValue="my-dashboards" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="my-dashboards">My Dashboards</TabsTrigger>
          {isCompanyAdmin && (
            <TabsTrigger value="templates">Templates</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="my-dashboards" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">My Dashboards</h3>
            {isCompanyAdmin && (
              <Button onClick={handleCreateDashboard}>
                <Plus className="mr-2 h-4 w-4" />
                Create Dashboard
              </Button>
            )}
          </div>

          {dashboards.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <p className="text-muted-foreground mb-4">No dashboards created yet</p>
                {isCompanyAdmin && (
                  <Button onClick={handleCreateDashboard}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Your First Dashboard
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dashboards.map((dashboard) => (
            <Card
              key={dashboard.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedDashboard?.id === dashboard.id
                  ? 'ring-2 ring-primary'
                  : ''
              }`}
              onClick={() => onDashboardSelect(dashboard)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      {dashboard.name}
                      {dashboard.isDefault && (
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                      )}
                    </CardTitle>
                    {dashboard.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {dashboard.description}
                      </p>
                    )}
                  </div>
                  {isCompanyAdmin && (
                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditDashboard(dashboard)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSetDefault(dashboard)}
                        title={dashboard.isDefault ? 'Remove default' : 'Set as default'}
                      >
                        {dashboard.isDefault ? (
                          <StarOff className="h-4 w-4" />
                        ) : (
                          <Star className="h-4 w-4" />
                        )}
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedDashboardToDelete(dashboard)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete the
                              dashboard and all its widgets.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDeleteDashboard}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  {dashboard.widgets?.length || 0} widget
                  {(dashboard.widgets?.length || 0) !== 1 ? 's' : ''}
                </div>
              </CardContent>
              </Card>
            ))}
            </div>
          )}
        </TabsContent>

        {isCompanyAdmin && (
          <TabsContent value="templates" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Dashboard Templates</h3>
              <p className="text-sm text-muted-foreground">
                Select templates to add to your dashboards
              </p>
            </div>

            {loadingTemplates ? (
              <div className="flex items-center justify-center p-8">
                <p className="text-muted-foreground">Loading templates...</p>
              </div>
            ) : templates.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <p className="text-muted-foreground mb-4">No templates available</p>
                  {isSuperAdmin && (
                    <Button onClick={handleCreateDashboard}>
                      <Plus className="mr-2 h-4 w-4" />
                      Create Template
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map((template) => (
                  <Card
                    key={template.id}
                    className="cursor-pointer transition-all hover:shadow-md"
                    onClick={() => handleSelectTemplate(template)}
                  >
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Layout className="h-4 w-4" />
                        {template.name}
                      </CardTitle>
                      {template.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {template.description}
                        </p>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="text-sm text-muted-foreground mb-4">
                        {template.widgets?.length || 0} widget
                        {(template.widgets?.length || 0) !== 1 ? 's' : ''}
                      </div>
                      <Button className="w-full" variant="outline">
                        <Plus className="mr-2 h-4 w-4" />
                        Add to My Dashboards
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        )}
      </Tabs>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingDashboard ? 'Edit Dashboard' : 'Create New Dashboard'}
            </DialogTitle>
            <DialogDescription>
              {editingDashboard
                ? 'Update dashboard information'
                : 'Create a new dashboard for your company'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dashboard-name">Name</Label>
              <Input
                id="dashboard-name"
                value={dashboardForm.name}
                onChange={(e) =>
                  setDashboardForm({ ...dashboardForm, name: e.target.value })
                }
                placeholder="Enter dashboard name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dashboard-description">Description (Optional)</Label>
              <Textarea
                id="dashboard-description"
                value={dashboardForm.description}
                onChange={(e) =>
                  setDashboardForm({ ...dashboardForm, description: e.target.value })
                }
                placeholder="Enter dashboard description"
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveDashboard} disabled={!dashboardForm.name}>
                {editingDashboard ? 'Update' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

