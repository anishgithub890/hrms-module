'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, MapPin, Users } from 'lucide-react';
import { territoryApi, Territory } from '@/lib/api/territory';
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
import { TerritoryForm } from '@/components/crm/territory-form';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';

export default function TerritoriesPage() {
  const { subscribe, isConnected } = useRealtime();
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTerritory, setSelectedTerritory] = useState<Territory | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [territoryToDelete, setTerritoryToDelete] = useState<Territory | null>(null);

  const fetchTerritories = useCallback(async () => {
    setLoading(true);
    try {
      const response = await territoryApi.getTerritories({
        page,
        limit: 10,
        search: search || undefined,
        type: typeFilter !== 'all' ? typeFilter : undefined,
        isActive: activeFilter !== 'all' ? activeFilter === 'active' : undefined,
      });
      setTerritories(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch territories');
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter, activeFilter]);

  useEffect(() => {
    fetchTerritories();
  }, [fetchTerritories]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('territory.created', () => {
      fetchTerritories();
    });

    const unsubscribeUpdated = subscribe('territory.updated', () => {
      fetchTerritories();
    });

    const unsubscribeDeleted = subscribe('territory.deleted', () => {
      fetchTerritories();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchTerritories]);

  const handleCreate = () => {
    setSelectedTerritory(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (territory: Territory) => {
    setSelectedTerritory(territory);
    setIsDialogOpen(true);
  };

  const handleDelete = (territory: Territory) => {
    setTerritoryToDelete(territory);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!territoryToDelete) return;
    try {
      await territoryApi.deleteTerritory(territoryToDelete.id);
      toast.success('Territory deleted successfully');
      setDeleteDialogOpen(false);
      setTerritoryToDelete(null);
      fetchTerritories();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete territory');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: Territory) => (
        <div>
          <div className="font-medium">{row.name}</div>
          {row.code && (
            <div className="text-sm text-muted-foreground">Code: {row.code}</div>
          )}
          {row.parent && (
            <div className="text-sm text-muted-foreground">Parent: {row.parent.name}</div>
          )}
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row: Territory) => (
        <Badge variant="outline">{row.type}</Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Territory) => (
        row.isActive ? (
          <Badge className="bg-green-500">Active</Badge>
        ) : (
          <Badge className="bg-gray-500">Inactive</Badge>
        )
      ),
    },
    {
      key: 'assignments',
      header: 'Assignments',
      render: (row: Territory) => (
        <div className="text-sm">
          {row._count?.assignments || 0} assignments
        </div>
      ),
    },
    {
      key: 'children',
      header: 'Sub-territories',
      render: (row: Territory) => (
        <div className="text-sm">
          {row._count?.children || 0} sub-territories
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Territory) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:territories:update']}>
              <DropdownMenuItem onClick={() => handleEdit(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:territories:delete']}>
              <DropdownMenuItem
                onClick={() => handleDelete(row)}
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
      <PermissionGuard requiredPermissions={['crm:territories:view', 'crm:territories:read']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Territories</h1>
              <p className="text-muted-foreground">Manage sales territories and assignments</p>
            </div>
            <PermissionGuard requiredPermissions={['crm:territories:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New Territory
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex gap-4 items-center">
            <input
              type="text"
              placeholder="Search territories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 max-w-sm px-3 py-2 border rounded-md"
            />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="all">All Types</option>
              <option value="geographic">Geographic</option>
              <option value="industry">Industry</option>
              <option value="product">Product</option>
            </select>
            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <DataTable
            columns={columns}
            data={territories}
            loading={loading}
            pagination={{
              page,
              total,
              limit: 10,
              totalPages: Math.ceil(total / 10),
              onPageChange: setPage,
            }}
          />

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {selectedTerritory ? 'Edit Territory' : 'Create Territory'}
                </DialogTitle>
                <DialogDescription>
                  {selectedTerritory
                    ? 'Update the territory details'
                    : 'Create a new territory'}
                </DialogDescription>
              </DialogHeader>
              <TerritoryForm
                territory={selectedTerritory}
                onSuccess={() => {
                  setIsDialogOpen(false);
                  setSelectedTerritory(null);
                  fetchTerritories();
                }}
                onCancel={() => {
                  setIsDialogOpen(false);
                  setSelectedTerritory(null);
                }}
              />
            </DialogContent>
          </Dialog>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Territory</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete territory "{territoryToDelete?.name}"? This action cannot be undone.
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

