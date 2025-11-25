'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { leaveTypeApi } from '@/lib/api/leave-type';
import { LeaveType } from '@/lib/types';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/use-auth';
import { Plus, Edit, Trash2, Calendar, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

export default function LeaveTypesPage() {
  const { isCompanyAdmin, isSuperAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [leaveTypes, setLeaveTypes] = useState<{
    default: Array<Omit<LeaveType, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>>;
    custom: LeaveType[];
    all: Array<LeaveType & { isDefault?: boolean }>;
  } | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedLeaveType, setSelectedLeaveType] = useState<LeaveType | null>(null);
  const [leaveTypeToDelete, setLeaveTypeToDelete] = useState<LeaveType | null>(null);
  const [showCodeInfo, setShowCodeInfo] = useState(false);
  const [codeInput, setCodeInput] = useState('');

  const canManage = isCompanyAdmin() || isSuperAdmin();

  // Reserved codes (default leave types)
  const reservedCodes = ['annual', 'medical_cert', 'medical_non_cert', 'comp_off'];
  
  // Get all used codes (reserved + custom)
  const usedCodes = [
    ...reservedCodes,
    ...(leaveTypes?.custom.map(t => t.code) || [])
  ];

  // Check if code is available
  const isCodeAvailable = (code: string) => {
    if (!code) return true;
    const normalizedCode = code.toLowerCase().trim();
    if (selectedLeaveType && normalizedCode === selectedLeaveType.code) return true;
    return !usedCodes.includes(normalizedCode);
  };

  // Generate code suggestions from name
  const generateCodeFromName = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');
  };

  useEffect(() => {
    fetchLeaveTypes();
  }, []);

  const fetchLeaveTypes = async () => {
    setLoading(true);
    try {
      const response = await leaveTypeApi.getLeaveTypes();
      setLeaveTypes(response.data || null);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch leave types');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedLeaveType(null);
    setCodeInput('');
    setShowCodeInfo(false);
    setIsDialogOpen(true);
  };

  const handleEdit = (leaveType: LeaveType) => {
    setSelectedLeaveType(leaveType);
    setCodeInput(leaveType.code);
    setShowCodeInfo(false);
    setIsDialogOpen(true);
  };

  const handleDelete = (leaveType: LeaveType) => {
    setLeaveTypeToDelete(leaveType);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!leaveTypeToDelete) return;

    try {
      await leaveTypeApi.deleteLeaveType(leaveTypeToDelete.id);
      toast.success('Leave type deleted successfully');
      setDeleteDialogOpen(false);
      setLeaveTypeToDelete(null);
      fetchLeaveTypes();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete leave type');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canManage) {
      toast.error('You do not have permission to manage leave types');
      return;
    }

    const formData = new FormData(e.currentTarget);
    const code = (formData.get('code') as string)?.toLowerCase().trim() || codeInput;
    
    // Validate code
    if (!code || !/^[a-z0-9_]+$/.test(code)) {
      toast.error('Code must contain only lowercase letters, numbers, and underscores');
      return;
    }

    if (!isCodeAvailable(code)) {
      toast.error(`Code "${code}" is already in use. Please choose a different code.`);
      return;
    }

    const data = {
      name: formData.get('name') as string,
      code: code,
      description: formData.get('description') as string || undefined,
      limit: formData.get('limit') ? parseInt(formData.get('limit') as string) : undefined,
      limitPeriod: formData.get('limitPeriod') as 'year' | 'month' | 'lifetime',
      requiresApproval: formData.get('requiresApproval') === 'true',
      order: formData.get('order') ? parseInt(formData.get('order') as string) : 0,
    };

    try {
      if (selectedLeaveType) {
        await leaveTypeApi.updateLeaveType(selectedLeaveType.id, data);
        toast.success('Leave type updated successfully');
      } else {
        await leaveTypeApi.createLeaveType(data);
        toast.success('Leave type created successfully');
      }
      setIsDialogOpen(false);
      setSelectedLeaveType(null);
      setCodeInput('');
      setShowCodeInfo(false);
      fetchLeaveTypes();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save leave type');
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
            <p className="mt-4 text-muted-foreground">Loading leave types...</p>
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
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              Custom Leave Types
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage custom leave types for your company. Default types cannot be modified.
            </p>
          </div>
          <Button onClick={handleCreate} size="lg">
            <Plus className="mr-2 h-4 w-4" />
            Add Custom Leave Type
          </Button>
        </div>

        {/* Default Leave Types */}
        <Card>
          <CardHeader>
            <CardTitle>Default Leave Types</CardTitle>
            <CardDescription>
              These leave types are always available and cannot be modified
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {leaveTypes?.default.map((type) => (
                <div
                  key={type.code}
                  className="p-4 border rounded-lg bg-muted/50"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{type.name}</h4>
                        <Badge variant="secondary">Default</Badge>
                      </div>
                      {type.description && (
                        <p className="text-sm text-muted-foreground mb-2">{type.description}</p>
                      )}
                      <div className="text-xs text-muted-foreground">
                        Code: <code className="bg-muted px-1 rounded">{type.code}</code>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Custom Leave Types */}
        <Card>
          <CardHeader>
            <CardTitle>Custom Leave Types</CardTitle>
            <CardDescription>
              Manage your company-specific leave types
            </CardDescription>
          </CardHeader>
          <CardContent>
            {leaveTypes?.custom.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No custom leave types yet. Create one to get started.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {leaveTypes?.custom.map((type) => (
                  <div
                    key={type.id}
                    className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold">{type.name}</h4>
                          {!type.isActive && (
                            <Badge variant="outline">Inactive</Badge>
                          )}
                        </div>
                        {type.description && (
                          <p className="text-sm text-muted-foreground mb-2">{type.description}</p>
                        )}
                        <div className="space-y-1 text-xs text-muted-foreground">
                          <div>
                            Code: <code className="bg-muted px-1 rounded">{type.code}</code>
                          </div>
                          {type.limit !== null && type.limit !== undefined && (
                            <div>
                              Limit: {type.limit} days per {type.limitPeriod}
                            </div>
                          )}
                          {(!type.limit || type.limit === null) && (
                            <div>No limit</div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(type)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(type)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Create/Edit Dialog */}
        <Dialog 
          open={isDialogOpen} 
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) {
              setSelectedLeaveType(null);
              setCodeInput('');
              setShowCodeInfo(false);
            }
          }}
        >
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedLeaveType ? 'Edit Leave Type' : 'Create Custom Leave Type'}
              </DialogTitle>
              <DialogDescription>
                {selectedLeaveType
                  ? 'Update the leave type details below.'
                  : 'Add a new custom leave type for your company.'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    defaultValue={selectedLeaveType?.name || ''}
                    required
                    placeholder="e.g., Sick Leave"
                    onChange={(e) => {
                      if (!selectedLeaveType) {
                        const generatedCode = generateCodeFromName(e.target.value);
                        setCodeInput(generatedCode);
                        const codeInput = document.getElementById('code') as HTMLInputElement;
                        if (codeInput && !codeInput.value) {
                          codeInput.value = generatedCode;
                        }
                      }
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code">
                    Code <span className="text-destructive">*</span>
                  </Label>
                  <div className="space-y-2">
                    <Input
                      id="code"
                      name="code"
                      value={codeInput || selectedLeaveType?.code || ''}
                      onChange={(e) => {
                        const value = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '');
                        setCodeInput(value);
                        e.target.value = value;
                      }}
                      required
                      disabled={!!selectedLeaveType}
                      placeholder="e.g., sick_leave"
                      pattern="[a-z0-9_]+"
                      title="Lowercase letters, numbers, and underscores only"
                      className={codeInput && !isCodeAvailable(codeInput) ? 'border-destructive' : ''}
                    />
                    {codeInput && !isCodeAvailable(codeInput) && (
                      <p className="text-xs text-destructive">
                        This code is already in use
                      </p>
                    )}
                    {codeInput && isCodeAvailable(codeInput) && codeInput.length > 0 && (
                      <p className="text-xs text-green-600 dark:text-green-400">
                        ✓ This code is available
                      </p>
                    )}
                    <Collapsible open={showCodeInfo} onOpenChange={setShowCodeInfo}>
                      <CollapsibleTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-auto p-1 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <Info className="h-3 w-3 mr-1" />
                          {showCodeInfo ? 'Hide' : 'Show'} available codes
                          {showCodeInfo ? (
                            <ChevronUp className="h-3 w-3 ml-1" />
                          ) : (
                            <ChevronDown className="h-3 w-3 ml-1" />
                          )}
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="mt-2">
                        <div className="p-3 bg-muted/50 rounded-md border space-y-2">
                          <div>
                            <p className="text-xs font-semibold mb-1">Reserved Codes (Default Leave Types):</p>
                            <div className="flex flex-wrap gap-1">
                              {reservedCodes.map((code) => (
                                <Badge key={code} variant="secondary" className="text-xs">
                                  <code>{code}</code>
                                </Badge>
                              ))}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              These codes are reserved and cannot be used
                            </p>
                          </div>
                          {leaveTypes?.custom && leaveTypes.custom.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold mb-1">Used Codes (Custom Leave Types):</p>
                              <div className="flex flex-wrap gap-1">
                                {leaveTypes.custom
                                  .filter(t => !selectedLeaveType || t.id !== selectedLeaveType.id)
                                  .map((type) => (
                                    <Badge key={type.id} variant="outline" className="text-xs">
                                      <code>{type.code}</code>
                                    </Badge>
                                  ))}
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">
                                These codes are already in use
                              </p>
                            </div>
                          )}
                          <div>
                            <p className="text-xs font-semibold mb-1">Code Format:</p>
                            <ul className="text-xs text-muted-foreground list-disc list-inside space-y-0.5">
                              <li>Lowercase letters only (a-z)</li>
                              <li>Numbers allowed (0-9)</li>
                              <li>Underscores allowed (_)</li>
                              <li>No spaces or special characters</li>
                              <li>Example: <code className="bg-muted px-1 rounded">sick_leave</code>, <code className="bg-muted px-1 rounded">personal_time</code></li>
                            </ul>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                    {!showCodeInfo && (
                      <p className="text-xs text-muted-foreground">
                        Unique identifier (lowercase, no spaces). Click "Show available codes" to see reserved and used codes.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={selectedLeaveType?.description || ''}
                  placeholder="Optional description for this leave type"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="limit">Limit (Days)</Label>
                  <Input
                    id="limit"
                    name="limit"
                    type="number"
                    min="0"
                    defaultValue={selectedLeaveType?.limit || ''}
                    placeholder="No limit"
                  />
                  <p className="text-xs text-muted-foreground">
                    Maximum days allowed (leave empty for unlimited)
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="limitPeriod">Limit Period</Label>
                  <Select
                    name="limitPeriod"
                    defaultValue={selectedLeaveType?.limitPeriod || 'year'}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="year">Per Year</SelectItem>
                      <SelectItem value="month">Per Month</SelectItem>
                      <SelectItem value="lifetime">Lifetime</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="order">Display Order</Label>
                <Input
                  id="order"
                  name="order"
                  type="number"
                  min="0"
                  defaultValue={selectedLeaveType?.order || 0}
                />
                <p className="text-xs text-muted-foreground">
                  Lower numbers appear first (default: 0)
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="requiresApproval">Requires Approval</Label>
                  <p className="text-sm text-muted-foreground">
                    Leave requests of this type require manager approval
                  </p>
                </div>
                <Switch
                  id="requiresApproval"
                  name="requiresApproval"
                  defaultChecked={selectedLeaveType?.requiresApproval ?? true}
                  value={selectedLeaveType?.requiresApproval ? 'true' : 'false'}
                  onCheckedChange={(checked) => {
                    const input = document.getElementById('requiresApproval') as HTMLInputElement;
                    if (input) {
                      input.value = checked ? 'true' : 'false';
                    }
                  }}
                />
                <input
                  type="hidden"
                  id="requiresApproval"
                  name="requiresApproval"
                  value={selectedLeaveType?.requiresApproval ? 'true' : 'false'}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {selectedLeaveType ? 'Update' : 'Create'} Leave Type
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Leave Type</AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div>
                  Are you sure you want to delete <strong>{leaveTypeToDelete?.name}</strong>?
                  {leaveTypeToDelete && (
                    <div className="mt-2 p-3 bg-muted/50 rounded-md">
                      <p className="text-sm">
                        This leave type will be deactivated if there are existing leave requests using it.
                        Otherwise, it will be permanently deleted.
                      </p>
                    </div>
                  )}
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}

