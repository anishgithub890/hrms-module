'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Target, Route } from 'lucide-react';
import { leadScoringRoutingApi, LeadScoringRule, LeadRoutingRule } from '@/lib/api/lead-scoring-routing';
import { Badge } from '@/components/ui/badge';
import toast from 'react-hot-toast';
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
import { useRealtime } from '@/lib/contexts/realtime-context';
import { LeadScoringRuleForm } from '@/components/crm/lead-scoring-rule-form';
import { LeadRoutingRuleForm } from '@/components/crm/lead-routing-rule-form';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function LeadScoringRoutingPage() {
  const { subscribe, isConnected } = useRealtime();
  const [activeTab, setActiveTab] = useState<'scoring' | 'routing'>('scoring');
  const [scoringRules, setScoringRules] = useState<LeadScoringRule[]>([]);
  const [routingRules, setRoutingRules] = useState<LeadRoutingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedScoringRule, setSelectedScoringRule] = useState<LeadScoringRule | null>(null);
  const [selectedRoutingRule, setSelectedRoutingRule] = useState<LeadRoutingRule | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<{ type: 'scoring' | 'routing'; id: string; name: string } | null>(null);

  const fetchScoringRules = useCallback(async () => {
    setLoading(true);
    try {
      const response = await leadScoringRoutingApi.getLeadScoringRules({
        page,
        limit: 10,
        search: search || undefined,
      });
      setScoringRules(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch lead scoring rules');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  const fetchRoutingRules = useCallback(async () => {
    setLoading(true);
    try {
      const response = await leadScoringRoutingApi.getLeadRoutingRules({
        page,
        limit: 10,
        search: search || undefined,
      });
      setRoutingRules(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch lead routing rules');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    if (activeTab === 'scoring') {
      fetchScoringRules();
    } else {
      fetchRoutingRules();
    }
  }, [activeTab, fetchScoringRules, fetchRoutingRules]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeScoringCreated = subscribe('lead_scoring_rule.created', () => {
      if (activeTab === 'scoring') fetchScoringRules();
    });
    const unsubscribeScoringUpdated = subscribe('lead_scoring_rule.updated', () => {
      if (activeTab === 'scoring') fetchScoringRules();
    });
    const unsubscribeScoringDeleted = subscribe('lead_scoring_rule.deleted', () => {
      if (activeTab === 'scoring') fetchScoringRules();
    });

    const unsubscribeRoutingCreated = subscribe('lead_routing_rule.created', () => {
      if (activeTab === 'routing') fetchRoutingRules();
    });
    const unsubscribeRoutingUpdated = subscribe('lead_routing_rule.updated', () => {
      if (activeTab === 'routing') fetchRoutingRules();
    });
    const unsubscribeRoutingDeleted = subscribe('lead_routing_rule.deleted', () => {
      if (activeTab === 'routing') fetchRoutingRules();
    });

    return () => {
      unsubscribeScoringCreated();
      unsubscribeScoringUpdated();
      unsubscribeScoringDeleted();
      unsubscribeRoutingCreated();
      unsubscribeRoutingUpdated();
      unsubscribeRoutingDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchScoringRules, fetchRoutingRules]);

  const handleCreate = () => {
    if (activeTab === 'scoring') {
      setSelectedScoringRule(null);
    } else {
      setSelectedRoutingRule(null);
    }
    setIsDialogOpen(true);
  };

  const handleEditScoring = (rule: LeadScoringRule) => {
    setSelectedScoringRule(rule);
    setIsDialogOpen(true);
  };

  const handleEditRouting = (rule: LeadRoutingRule) => {
    setSelectedRoutingRule(rule);
    setIsDialogOpen(true);
  };

  const handleDelete = (type: 'scoring' | 'routing', id: string, name: string) => {
    setRuleToDelete({ type, id, name });
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!ruleToDelete) return;
    try {
      if (ruleToDelete.type === 'scoring') {
        await leadScoringRoutingApi.deleteLeadScoringRule(ruleToDelete.id);
      } else {
        await leadScoringRoutingApi.deleteLeadRoutingRule(ruleToDelete.id);
      }
      toast.success('Rule deleted successfully');
      setDeleteDialogOpen(false);
      setRuleToDelete(null);
      if (activeTab === 'scoring') {
        fetchScoringRules();
      } else {
        fetchRoutingRules();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete rule');
    }
  };

  const scoringColumns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: LeadScoringRule) => (
        <div>
          <div className="font-medium">{row.name}</div>
          {row.description && (
            <div className="text-sm text-muted-foreground">{row.description}</div>
          )}
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row: LeadScoringRule) => (
        <div className="text-sm">{row.priority}</div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: LeadScoringRule) => (
        row.isActive ? (
          <Badge className="bg-green-500">Active</Badge>
        ) : (
          <Badge className="bg-gray-500">Inactive</Badge>
        )
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: LeadScoringRule) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:lead_scoring:update']}>
              <DropdownMenuItem onClick={() => handleEditScoring(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:lead_scoring:delete']}>
              <DropdownMenuItem
                onClick={() => handleDelete('scoring', row.id, row.name)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </PermissionGuard>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const routingColumns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: LeadRoutingRule) => (
        <div>
          <div className="font-medium">{row.name}</div>
          {row.description && (
            <div className="text-sm text-muted-foreground">{row.description}</div>
          )}
        </div>
      ),
    },
    {
      key: 'routingType',
      header: 'Routing Type',
      render: (row: LeadRoutingRule) => (
        <Badge variant="outline">{row.routingType}</Badge>
      ),
    },
    {
      key: 'assignTo',
      header: 'Assign To',
      render: (row: LeadRoutingRule) => (
        <div className="text-sm">
          {row.assignTo ? `${row.assignTo.firstName} ${row.assignTo.lastName}` : row.territory?.name || '-'}
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row: LeadRoutingRule) => (
        <div className="text-sm">{row.priority}</div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: LeadRoutingRule) => (
        row.isActive ? (
          <Badge className="bg-green-500">Active</Badge>
        ) : (
          <Badge className="bg-gray-500">Inactive</Badge>
        )
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: LeadRoutingRule) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:lead_routing:update']}>
              <DropdownMenuItem onClick={() => handleEditRouting(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:lead_routing:delete']}>
              <DropdownMenuItem
                onClick={() => handleDelete('routing', row.id, row.name)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </PermissionGuard>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <MainLayout>
      <PermissionGuard requiredPermissions={['crm:lead_scoring:view', 'crm:lead_routing:view']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Lead Scoring & Routing</h1>
              <p className="text-muted-foreground">Manage lead scoring and routing rules</p>
            </div>
            <PermissionGuard requiredPermissions={activeTab === 'scoring' ? ['crm:lead_scoring:create'] : ['crm:lead_routing:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New {activeTab === 'scoring' ? 'Scoring Rule' : 'Routing Rule'}
              </Button>
            </PermissionGuard>
          </div>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'scoring' | 'routing')}>
            <TabsList>
              <TabsTrigger value="scoring">Lead Scoring Rules</TabsTrigger>
              <TabsTrigger value="routing">Lead Routing Rules</TabsTrigger>
            </TabsList>

            <TabsContent value="scoring" className="space-y-4">
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  placeholder="Search scoring rules..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 max-w-sm px-3 py-2 border rounded-md"
                />
              </div>

              <DataTable
                columns={scoringColumns}
                data={scoringRules}
                loading={loading}
                pagination={{
                  page,
                  total,
                  limit: 10,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </TabsContent>

            <TabsContent value="routing" className="space-y-4">
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  placeholder="Search routing rules..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 max-w-sm px-3 py-2 border rounded-md"
                />
              </div>

              <DataTable
                columns={routingColumns}
                data={routingRules}
                loading={loading}
                pagination={{
                  page,
                  total,
                  limit: 10,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </TabsContent>
          </Tabs>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {activeTab === 'scoring'
                    ? (selectedScoringRule ? 'Edit Lead Scoring Rule' : 'Create Lead Scoring Rule')
                    : (selectedRoutingRule ? 'Edit Lead Routing Rule' : 'Create Lead Routing Rule')}
                </DialogTitle>
                <DialogDescription>
                  {activeTab === 'scoring'
                    ? (selectedScoringRule ? 'Update the lead scoring rule' : 'Create a new lead scoring rule')
                    : (selectedRoutingRule ? 'Update the lead routing rule' : 'Create a new lead routing rule')}
                </DialogDescription>
              </DialogHeader>
              {activeTab === 'scoring' ? (
                <LeadScoringRuleForm
                  rule={selectedScoringRule}
                  onSuccess={() => {
                    setIsDialogOpen(false);
                    setSelectedScoringRule(null);
                    fetchScoringRules();
                  }}
                  onCancel={() => {
                    setIsDialogOpen(false);
                    setSelectedScoringRule(null);
                  }}
                />
              ) : (
                <LeadRoutingRuleForm
                  rule={selectedRoutingRule}
                  onSuccess={() => {
                    setIsDialogOpen(false);
                    setSelectedRoutingRule(null);
                    fetchRoutingRules();
                  }}
                  onCancel={() => {
                    setIsDialogOpen(false);
                    setSelectedRoutingRule(null);
                  }}
                />
              )}
            </DialogContent>
          </Dialog>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete {ruleToDelete?.type === 'scoring' ? 'Scoring' : 'Routing'} Rule</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete rule "{ruleToDelete?.name}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </PermissionGuard>
    </MainLayout>
  );
}

