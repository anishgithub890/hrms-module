'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';
import { Dashboard } from '@/lib/types';
import { dashboardApi } from '@/lib/api/dashboard';
import { DashboardBuilder } from '@/components/dashboard/dashboard-builder';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { user } = useAuth();
  const [selectedDashboard, setSelectedDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDefaultDashboard();
  }, []);

  const loadDefaultDashboard = async () => {
    try {
      setLoading(true);
      const response = await dashboardApi.getDefaultDashboard();
      if (response.data) {
        setSelectedDashboard(response.data);
      }
    } catch (error: any) {
      // If no default dashboard exists, that's okay
      if (error.response?.status === 404) {
        // 404 is expected if no default dashboard exists
        return;
      }
      
      // Don't log or show error for license expiry (already handled by API client)
      if (error.isLicenseExpiry) {
        // License expiry is already handled - just return silently
        return;
      }
      
      // Only log and show error for other types of errors
      console.error('Failed to load default dashboard:', error);
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleDashboardSelect = (dashboard: Dashboard) => {
    setSelectedDashboard(dashboard);
  };

  const handleDashboardSave = () => {
    // Refresh the selected dashboard
    if (selectedDashboard) {
      dashboardApi
        .getDashboardById(selectedDashboard.id)
        .then((response) => {
          if (response.data) {
            setSelectedDashboard(response.data);
          }
        })
        .catch((error) => {
          console.error('Failed to refresh dashboard:', error);
        });
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.firstName} {user?.lastName}
          </p>
        </div>

        <DashboardBuilder
          dashboard={selectedDashboard}
          onSave={handleDashboardSave}
        />
      </div>
    </MainLayout>
  );
}

