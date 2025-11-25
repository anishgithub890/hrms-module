'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { leaveConfigApi } from '@/lib/api/leave-config';
import { LeaveConfiguration } from '@/lib/types';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/use-auth';
import { Settings, Save } from 'lucide-react';

export default function LeaveConfigPage() {
  const { isCompanyAdmin, isSuperAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState<LeaveConfiguration | null>(null);
  const [compOffEnabled, setCompOffEnabled] = useState(true);

  const canManage = isCompanyAdmin() || isSuperAdmin();

  useEffect(() => {
    if (canManage) {
      fetchConfig();
    }
  }, [canManage]);

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const response = await leaveConfigApi.getConfig();
      const configData = response.data || null;
      setConfig(configData);
      setCompOffEnabled(configData?.compOffEnabled ?? true);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch leave configuration');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canManage) {
      toast.error('You do not have permission to update leave configuration');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData(e.currentTarget);
      const data = {
        annualLeaveAccrualRate: parseFloat(formData.get('annualLeaveAccrualRate') as string) || 2.5,
        annualLeaveMaxBalance: formData.get('annualLeaveMaxBalance') 
          ? parseFloat(formData.get('annualLeaveMaxBalance') as string) 
          : undefined,
        medicalCertLimit: parseInt(formData.get('medicalCertLimit') as string) || 10,
        medicalNonCertLimit: parseInt(formData.get('medicalNonCertLimit') as string) || 5,
        compOffEnabled: compOffEnabled,
        compOffValidityDays: formData.get('compOffValidityDays') 
          ? parseInt(formData.get('compOffValidityDays') as string) 
          : undefined,
      };

      const response = await leaveConfigApi.updateConfig(data);
      const updatedConfig = response.data || null;
      setConfig(updatedConfig);
      setCompOffEnabled(updatedConfig?.compOffEnabled ?? true);
      toast.success('Leave configuration updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update leave configuration');
    } finally {
      setSaving(false);
    }
  };

  if (!canManage) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-muted-foreground">You do not have permission to access this page</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading configuration...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Settings className="h-6 w-6 text-primary" />
              </div>
              Leave Configuration
            </h1>
            <p className="text-muted-foreground mt-1">
              Configure leave types, limits, and accrual rates for your company
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Annual Leave Configuration */}
          <Card>
            <CardHeader>
              <CardTitle>Annual Leave</CardTitle>
              <CardDescription>
                Configure annual leave accrual and balance limits
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="annualLeaveAccrualRate">
                    Accrual Rate (Days per Month) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="annualLeaveAccrualRate"
                    name="annualLeaveAccrualRate"
                    type="number"
                    step="0.1"
                    min="0"
                    defaultValue={config?.annualLeaveAccrualRate || 2.5}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Annual leave accrues at this rate per month (default: 2.5 days/month = 30 days/year)
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="annualLeaveMaxBalance">Maximum Balance (Days)</Label>
                  <Input
                    id="annualLeaveMaxBalance"
                    name="annualLeaveMaxBalance"
                    type="number"
                    step="0.1"
                    min="0"
                    defaultValue={config?.annualLeaveMaxBalance || ''}
                    placeholder="No limit"
                  />
                  <p className="text-xs text-muted-foreground">
                    Optional: Maximum annual leave balance cap (leave empty for no limit)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Medical Leave Configuration */}
          <Card>
            <CardHeader>
              <CardTitle>Medical Leave</CardTitle>
              <CardDescription>
                Set limits for medical leave types (per year)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="medicalCertLimit">
                    Medical Leave (Cert) Limit <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="medicalCertLimit"
                    name="medicalCertLimit"
                    type="number"
                    min="0"
                    defaultValue={config?.medicalCertLimit || 10}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Maximum days per year for certified medical leave (default: 10 days)
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="medicalNonCertLimit">
                    Medical Leave (Non Cert) Limit <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="medicalNonCertLimit"
                    name="medicalNonCertLimit"
                    type="number"
                    min="0"
                    defaultValue={config?.medicalNonCertLimit || 5}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Maximum days per year for non-certified medical leave (default: 5 days)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comp Off Configuration */}
          <Card>
            <CardHeader>
              <CardTitle>Compensatory Off (Comp Off)</CardTitle>
              <CardDescription>
                Configure compensatory leave settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5 flex-1">
                  <Label htmlFor="compOffEnabled" className="text-base font-medium">
                    Enable Comp Off
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Allow employees to request compensatory off leave
                  </p>
                </div>
                <Switch
                  id="compOffEnabled"
                  checked={compOffEnabled}
                  onCheckedChange={(checked) => {
                    setCompOffEnabled(checked);
                  }}
                  disabled={saving}
                />
              </div>
              <div className={`space-y-2 transition-opacity ${compOffEnabled ? 'opacity-100' : 'opacity-50'}`}>
                <Label htmlFor="compOffValidityDays">Validity Period (Days)</Label>
                <Input
                  id="compOffValidityDays"
                  name="compOffValidityDays"
                  type="number"
                  min="0"
                  defaultValue={config?.compOffValidityDays || ''}
                  placeholder="No expiration"
                  disabled={!compOffEnabled || saving}
                />
                <p className="text-xs text-muted-foreground">
                  Optional: Number of days before comp off expires (leave empty for no expiration)
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <Settings className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                  Custom Leave Types
                </h4>
                <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                  Manage custom leave types for your company. Default types (Annual Leave, Medical Leave, Comp Off) are always available.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => window.location.href = '/hrms/leave-types'}
                  className="border-blue-300 text-blue-700 hover:bg-blue-100 dark:border-blue-700 dark:text-blue-300 dark:hover:bg-blue-900"
                >
                  Manage Custom Leave Types
                </Button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="submit" disabled={saving} size="lg">
              <Save className="mr-2 h-4 w-4" />
              {saving ? 'Saving...' : 'Save Configuration'}
            </Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}

