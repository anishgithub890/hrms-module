'use client';

import { useState, useEffect } from 'react';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Key, Copy, Calendar, Trash2, Check } from 'lucide-react';
import { apiKeyApi, ApiKey } from '@/lib/api/api-key';
import { Badge } from '@/components/ui/badge';
import { format, differenceInMonths } from 'date-fns';
import toast from 'react-hot-toast';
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
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MainLayout } from '@/components/layout/main-layout';

export default function ApiKeysPage() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [selectedApiKey, setSelectedApiKey] = useState<ApiKey | null>(null);
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [expirationMonths, setExpirationMonths] = useState<number>(6);
  const [displayKeyDialogOpen, setDisplayKeyDialogOpen] = useState(false);
  const [keyToDisplay, setKeyToDisplay] = useState<string | null>(null);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [apiKeyToRevoke, setApiKeyToRevoke] = useState<ApiKey | null>(null);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [copiedInDialog, setCopiedInDialog] = useState(false);

  useEffect(() => {
    fetchApiKeys();
  }, [page]);

  useEffect(() => {
    if (isGenerateDialogOpen && selectedApiKey?.expiresAt) {
      const requestedExpiryDate = new Date(selectedApiKey.expiresAt);
      const now = new Date();
      const diffMonths = differenceInMonths(requestedExpiryDate, now);
      
      if (diffMonths <= 0) {
        setExpirationMonths(0);
      } else if (diffMonths <= 2) {
        setExpirationMonths(2);
      } else if (diffMonths <= 4) {
        setExpirationMonths(4);
      } else if (diffMonths <= 6) {
        setExpirationMonths(6);
      } else {
        setExpirationMonths(12);
      }
    } else if (isGenerateDialogOpen) {
      setExpirationMonths(6);
    }
  }, [isGenerateDialogOpen, selectedApiKey]);

  const fetchApiKeys = async () => {
    setLoading(true);
    try {
      const response = await apiKeyApi.getAllApiKeys({
        page,
        limit: 10,
      });
      setApiKeys(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch API keys');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateApiKey = async () => {
    if (!selectedApiKey) return;
    try {
      const response = await apiKeyApi.generateApiKey(selectedApiKey.id, expirationMonths);
      const generatedApiKey = response.data?.plainApiKey || response.data?.plainKey;
      if (generatedApiKey) {
        setGeneratedKey(generatedApiKey);
        setKeyToDisplay(generatedApiKey);
        setDisplayKeyDialogOpen(true);
        toast.success('API key generated successfully');
        setIsGenerateDialogOpen(false);
        fetchApiKeys();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to generate API key');
    }
  };

  const handleRevokeApiKey = async () => {
    if (!apiKeyToRevoke) return;
    try {
      await apiKeyApi.revokeApiKey(apiKeyToRevoke.id);
      toast.success('API key revoked successfully');
      setRevokeDialogOpen(false);
      setApiKeyToRevoke(null);
      fetchApiKeys();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to revoke API key');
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
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'secondary',
      active: 'default',
      expired: 'destructive',
      revoked: 'destructive',
    };
    return <Badge variant={variants[status] || 'outline'}>{status.toUpperCase()}</Badge>;
  };

  const columns = [
    {
      key: 'company',
      header: 'Company',
      render: (row: ApiKey) => row.company?.name || 'N/A',
    },
    {
      key: 'requestedBy',
      header: 'Requested By',
      render: (row: ApiKey) =>
        row.requestedBy
          ? `${row.requestedBy.firstName} ${row.requestedBy.lastName}`
          : 'N/A',
    },
    {
      key: 'apiKey',
      header: 'API Key',
      render: (row: ApiKey) => {
        // Check both plainKey and plainApiKey for compatibility
        const apiKey = row.plainKey || row.plainApiKey;
        
        if (row.status === 'active') {
          if (apiKey) {
            // Plain key is available (decrypted from database)
            const isCopied = copiedKeyId === row.id;
            return (
              <div className="flex items-center gap-2">
                <code className="text-sm font-mono bg-muted px-2 py-1 rounded break-all">
                  {apiKey}
                </code>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => copyToClipboard(apiKey, row.id)}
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
          } else {
            // Active key exists but plain key is not available (decryption failed or not stored)
            return (
              <div className="flex items-center gap-2">
                <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                  sk_live_••••••••••••••••••••••••••••••••
                </code>
                <span className="text-xs text-muted-foreground" title="API key exists but cannot be decrypted. The key may have been generated before encryption was enabled.">
                  (Cannot decrypt)
                </span>
              </div>
            );
          }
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
      key: 'actions',
      header: 'Actions',
      render: (row: ApiKey) => {
        return (
          <div className="flex items-center gap-2">
            {row.status === 'pending' && (
              <Button
                size="sm"
                onClick={() => {
                  setSelectedApiKey(row);
                  setIsGenerateDialogOpen(true);
                }}
              >
                Generate Key
              </Button>
            )}
            {row.status === 'active' && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  setApiKeyToRevoke(row);
                  setRevokeDialogOpen(true);
                }}
              >
                Revoke
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">API Keys Management</h1>
            <p className="text-muted-foreground mt-1">
              Manage API key requests and generate keys for companies
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>API Key Requests</CardTitle>
            <CardDescription>All API key requests from companies</CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={columns}
              data={apiKeys}
              loading={loading}
              pagination={{
                page,
                total,
                limit: 10,
                totalPages: Math.ceil(total / 10),
                onPageChange: setPage,
              }}
            />
          </CardContent>
        </Card>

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
              <DialogTitle>API Key Generated</DialogTitle>
              <DialogDescription>
                Your API key has been generated and saved securely. You can copy it now or retrieve it later from the API Keys table.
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

        {/* Revoke API Key Dialog */}
        <AlertDialog open={revokeDialogOpen} onOpenChange={setRevokeDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Revoke API Key</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to revoke this API key? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleRevokeApiKey}>Revoke</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}

