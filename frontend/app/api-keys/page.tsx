'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Key, Clock, CheckCircle2, XCircle, Calendar, Copy, Trash2, Check } from 'lucide-react';
import { apiKeyApi, ApiKey } from '@/lib/api/api-key';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PermissionGuard } from '@/components/auth/permission-guard';

export default function ApiKeysPage() {
  const { isSuperAdmin, isCompanyAdmin } = useAuth();
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [selectedApiKey, setSelectedApiKey] = useState<ApiKey | null>(null);
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [expirationMonths, setExpirationMonths] = useState<number>(2);
  const [requestExpirationMonths, setRequestExpirationMonths] = useState<number>(6);
  const [requestName, setRequestName] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [apiKeyToDelete, setApiKeyToDelete] = useState<ApiKey | null>(null);
  const [displayKeyDialogOpen, setDisplayKeyDialogOpen] = useState(false);
  const [keyToDisplay, setKeyToDisplay] = useState<string | null>(null);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [copiedInDialog, setCopiedInDialog] = useState(false);

  const isSuper = isSuperAdmin();
  const isCompany = isCompanyAdmin();

  useEffect(() => {
    fetchApiKeys();
  }, [page, isSuper, isCompany]);

  const fetchApiKeys = async () => {
    setLoading(true);
    try {
      if (isSuper) {
        const response = await apiKeyApi.getApiKeyRequests({
          page,
          limit: 10,
        });
        setApiKeys(response.data || []);
        setTotal(response.pagination?.total || 0);
      } else if (isCompany) {
        const response = await apiKeyApi.getMyApiKeys();
        setApiKeys(response.data || []);
        setTotal(response.data?.length || 0);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch API keys');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestApiAccess = async () => {
    try {
      await apiKeyApi.requestApiAccess({ 
        name: requestName || undefined,
        expirationMonths: requestExpirationMonths || undefined
      });
      toast.success('API access requested successfully');
      setIsRequestDialogOpen(false);
      setRequestName('');
      setRequestExpirationMonths(6);
      fetchApiKeys();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to request API access');
    }
  };

  const handleGenerateApiKey = async () => {
    if (!selectedApiKey) return;
    try {
      // If expirationMonths matches the requested expiration, use null to auto-select
      // Otherwise use the selected expirationMonths
      const expirationToUse = (selectedApiKey.expiresAt && expirationMonths > 0) 
        ? expirationMonths 
        : (expirationMonths === 0 ? 0 : null);
      const response = await apiKeyApi.generateApiKey(selectedApiKey.id, expirationToUse);
      setGeneratedKey(response.data?.plainApiKey || null);
      setKeyToDisplay(response.data?.plainApiKey || null);
      setDisplayKeyDialogOpen(true);
      toast.success('API key generated successfully. Please save it securely.');
      fetchApiKeys();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to generate API key');
    }
  };

  const handleRevokeApiKey = async (apiKey: ApiKey) => {
    try {
      await apiKeyApi.revokeApiKey(apiKey.id);
      toast.success('API key revoked successfully');
      fetchApiKeys();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to revoke API key');
    }
  };

  const handleCancelRequest = async () => {
    if (!apiKeyToDelete) return;
    try {
      await apiKeyApi.cancelApiKeyRequest(apiKeyToDelete.id);
      toast.success('API key request cancelled successfully');
      setDeleteDialogOpen(false);
      setApiKeyToDelete(null);
      fetchApiKeys();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to cancel request');
    }
  };

  const copyToClipboard = (text: string, keyId?: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
    
    // Show animation
    if (keyId) {
      setCopiedKeyId(keyId);
      setTimeout(() => setCopiedKeyId(null), 2000);
    } else {
      setCopiedInDialog(true);
      setTimeout(() => setCopiedInDialog(false), 2000);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      pending: { label: 'Pending', variant: 'secondary' },
      approved: { label: 'Approved', variant: 'default' },
      active: { label: 'Active', variant: 'default' },
      expired: { label: 'Expired', variant: 'destructive' },
      revoked: { label: 'Revoked', variant: 'destructive' },
    };

    const config = statusConfig[status] || { label: status, variant: 'outline' };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: ApiKey) => row.name || 'N/A',
    },
    ...(isSuper
      ? [
          {
            key: 'company',
            header: 'Company',
            render: (row: ApiKey) => row.company?.name || 'N/A',
          },
          {
            key: 'requestedBy',
            header: 'Requested By',
            render: (row: ApiKey) => row.requestedBy?.email || 'N/A',
          },
        ]
      : []),
    {
      key: 'apiKey',
      header: 'API Key',
      render: (row: ApiKey) => {
        // Check both plainKey and plainApiKey for compatibility
        const apiKey = row.plainKey || row.plainApiKey;
        
        if (row.status === 'active' && apiKey) {
          // Show complete API key without hiding
          const isCopied = copiedKeyId === row.id;
          return (
            <div className="flex items-center gap-2">
              <code className="text-sm font-mono bg-muted px-2 py-1 rounded break-all">
                {apiKey}
              </code>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  copyToClipboard(apiKey, row.id);
                }}
                className="h-6 w-6 p-0 shrink-0 relative"
                title={isCopied ? "Copied!" : "Copy API key"}
              >
                {isCopied ? (
                  <Check className="h-3 w-3 text-green-600 transition-all duration-200 animate-pulse" />
                ) : (
                  <Copy className="h-3 w-3 transition-all duration-200" />
                )}
              </Button>
            </div>
          );
        }
        
        if (row.status === 'active' && !apiKey) {
          // Active key but plain key not available - this shouldn't happen for company admins
          // but show a helpful message
          return (
            <span className="text-muted-foreground text-sm">
              Key exists but cannot be displayed. Please contact support.
            </span>
          );
        }
        
        if (row.status === 'pending') {
          return <span className="text-muted-foreground text-sm">Pending approval</span>;
        }
        
        // For expired, revoked, or other statuses
        return <span className="text-muted-foreground text-sm">Not available</span>;
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: ApiKey) => getStatusBadge(row.status),
    },
    {
      key: 'validTill',
      header: 'Valid Till',
      render: (row: ApiKey) => {
        if (row.expiresAt) {
          const expiryDate = new Date(row.expiresAt);
          const isExpired = expiryDate < new Date();
          return (
            <div className="flex items-center gap-2">
              <Calendar className={`h-4 w-4 ${isExpired ? 'text-destructive' : 'text-muted-foreground'}`} />
              <span className={isExpired ? 'text-destructive' : ''}>
                {format(expiryDate, 'MMM dd, yyyy')}
              </span>
            </div>
          );
        }
        return <span className="text-muted-foreground">Never expires</span>;
      },
    },
    {
      key: 'lastUsedAt',
      header: 'Last Used',
      render: (row: ApiKey) =>
        row.lastUsedAt
          ? format(new Date(row.lastUsedAt), 'MMM dd, yyyy HH:mm')
          : 'Never',
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: ApiKey) => format(new Date(row.createdAt), 'MMM dd, yyyy'),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: ApiKey) => {
        return (
          <div className="flex items-center gap-2">
            {isSuper && row.status === 'pending' && (
              <Button
                size="sm"
                onClick={() => {
                  setSelectedApiKey(row);
                  // Auto-calculate expiration months from requested date
                  if (row.expiresAt) {
                    const requestedDate = new Date(row.expiresAt);
                    const now = new Date();
                    const diffTime = requestedDate.getTime() - now.getTime();
                    const diffMonths = Math.round(diffTime / (1000 * 60 * 60 * 24 * 30));
                    if (diffMonths > 0) {
                      // Find closest match to requested months
                      const options = [2, 4, 6, 12];
                      const closest = options.reduce((prev, curr) => 
                        Math.abs(curr - diffMonths) < Math.abs(prev - diffMonths) ? curr : prev
                      );
                      setExpirationMonths(closest);
                    } else if (diffMonths <= 0) {
                      setExpirationMonths(0); // No expiration if already passed
                    }
                  } else {
                    setExpirationMonths(0); // No expiration if not requested
                  }
                  setIsGenerateDialogOpen(true);
                }}
              >
                Generate Key
              </Button>
            )}
            {isSuper && row.status === 'active' && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleRevokeApiKey(row)}
              >
                Revoke
              </Button>
            )}
            {isCompany && row.status === 'pending' && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  setApiKeyToDelete(row);
                  setDeleteDialogOpen(true);
                }}
              >
                Cancel
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  // Only show page to super admin or company admin
  if (!isSuper && !isCompany) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-muted-foreground">Access denied. Only company admins and super admins can access this page.</p>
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
              <h1 className="text-3xl font-bold">API Keys</h1>
              <p className="text-muted-foreground mt-1">
                {isSuper
                  ? 'Manage API key requests and generate keys for companies'
                  : 'Request and manage API access for your company'}
              </p>
            </div>
            {isCompany && (
              <Button onClick={() => setIsRequestDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Request API Access
              </Button>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>API Keys</CardTitle>
              <CardDescription>
                {isSuper
                  ? 'All API key requests from companies'
                  : 'Your company API keys'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={columns}
                data={apiKeys}
                loading={loading}
                pagination={
                  isSuper
                    ? {
                        page,
                        total,
                        limit: 10,
                        totalPages: Math.ceil(total / 10),
                        onPageChange: setPage,
                      }
                    : undefined
                }
              />
            </CardContent>
          </Card>

          {/* Request API Access Dialog */}
          <Dialog open={isRequestDialogOpen} onOpenChange={setIsRequestDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request API Access</DialogTitle>
                <DialogDescription>
                  Request API access for your company. A super admin will review and generate an API key.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Name (Optional)</Label>
                  <Input
                    id="name"
                    value={requestName}
                    onChange={(e) => setRequestName(e.target.value)}
                    placeholder="e.g., Production API Key"
                  />
                </div>
                <div>
                  <Label htmlFor="requestExpiration">Requested Expiration Period</Label>
                  <Select
                    value={requestExpirationMonths.toString()}
                    onValueChange={(value) => setRequestExpirationMonths(parseInt(value))}
                  >
                    <SelectTrigger id="requestExpiration">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">No expiration</SelectItem>
                      <SelectItem value="2">2 months</SelectItem>
                      <SelectItem value="4">4 months</SelectItem>
                      <SelectItem value="6">6 months</SelectItem>
                      <SelectItem value="12">1 year</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    This is your requested expiration. Super admin may adjust it when generating the key.
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsRequestDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleRequestApiAccess}>Request Access</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {/* Generate API Key Dialog */}
          <Dialog open={isGenerateDialogOpen} onOpenChange={setIsGenerateDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Generate API Key</DialogTitle>
                <DialogDescription>
                  Generate an API key for this request. The key will be shown only once.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                {selectedApiKey && selectedApiKey.expiresAt && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-md">
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      <strong>Requested expiration:</strong> {format(new Date(selectedApiKey.expiresAt), 'MMM dd, yyyy')}
                      <br />
                      <span className="text-xs">Expiration period has been auto-selected based on the requested date.</span>
                    </p>
                  </div>
                )}
                <div>
                  <Label htmlFor="expiration">Expiration Period</Label>
                  <Select
                    value={expirationMonths.toString()}
                    onValueChange={(value) => setExpirationMonths(parseInt(value))}
                  >
                    <SelectTrigger id="expiration">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">No expiration</SelectItem>
                      <SelectItem value="2">2 months</SelectItem>
                      <SelectItem value="4">4 months</SelectItem>
                      <SelectItem value="6">6 months</SelectItem>
                      <SelectItem value="12">1 year</SelectItem>
                    </SelectContent>
                  </Select>
                  {selectedApiKey && selectedApiKey.expiresAt && (
                    <p className="text-xs text-muted-foreground mt-1">
                      You can adjust this if needed. Default is based on the requested expiration date.
                    </p>
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsGenerateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleGenerateApiKey}>Generate Key</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {/* Display Generated Key Dialog */}
          <Dialog open={displayKeyDialogOpen} onOpenChange={setDisplayKeyDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Your API Key</DialogTitle>
                <DialogDescription>
                  Your API key has been generated and saved securely. You can copy it now or view it later from the API Keys table.
                </DialogDescription>
              </DialogHeader>
              {keyToDisplay && (
                <div className="space-y-4">
                  <div className="bg-muted p-4 rounded-md">
                    <p className="text-sm font-medium mb-2">API Key:</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-sm break-all font-mono">{keyToDisplay}</code>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(keyToDisplay)}
                        className="relative"
                      >
                        {copiedInDialog ? (
                          <Check className="h-4 w-4 text-green-600 transition-all duration-200 animate-pulse" />
                        ) : (
                          <Copy className="h-4 w-4 transition-all duration-200" />
                        )}
                      </Button>
                    </div>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-md">
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      ℹ️ This key has been saved securely in the database. You can view it again anytime from the API Keys table.
                    </p>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => {
                      setDisplayKeyDialogOpen(false);
                      setKeyToDisplay(null);
                      setGeneratedKey(null);
                      setSelectedApiKey(null);
                    }}
                  >
                    Got It
                  </Button>
                </div>
              )}
            </DialogContent>
          </Dialog>

          {/* Cancel Request Dialog */}
          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cancel API Key Request</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to cancel this API key request? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleCancelRequest}>Confirm</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </MainLayout>
  );
}

