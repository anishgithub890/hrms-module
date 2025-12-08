'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, BookOpen, DollarSign } from 'lucide-react';
import { priceBookApi, PriceBook } from '@/lib/api/price-book';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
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
import { PriceBookForm } from '@/components/crm/price-book-form';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';

export default function PriceBooksPage() {
  const { subscribe, isConnected } = useRealtime();
  const [priceBooks, setPriceBooks] = useState<PriceBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPriceBook, setSelectedPriceBook] = useState<PriceBook | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [priceBookToDelete, setPriceBookToDelete] = useState<PriceBook | null>(null);

  const fetchPriceBooks = useCallback(async () => {
    setLoading(true);
    try {
      const response = await priceBookApi.getPriceBooks({
        page,
        limit: 10,
        search: search || undefined,
        isActive: activeFilter !== 'all' ? activeFilter === 'active' : undefined,
      });
      setPriceBooks(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch price books');
    } finally {
      setLoading(false);
    }
  }, [page, search, activeFilter]);

  useEffect(() => {
    fetchPriceBooks();
  }, [fetchPriceBooks]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('price_book.created', () => {
      fetchPriceBooks();
    });

    const unsubscribeUpdated = subscribe('price_book.updated', () => {
      fetchPriceBooks();
    });

    const unsubscribeDeleted = subscribe('price_book.deleted', () => {
      fetchPriceBooks();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchPriceBooks]);

  const handleCreate = () => {
    setSelectedPriceBook(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (priceBook: PriceBook) => {
    setSelectedPriceBook(priceBook);
    setIsDialogOpen(true);
  };

  const handleDelete = (priceBook: PriceBook) => {
    setPriceBookToDelete(priceBook);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!priceBookToDelete) return;
    try {
      await priceBookApi.deletePriceBook(priceBookToDelete.id);
      toast.success('Price book deleted successfully');
      setDeleteDialogOpen(false);
      setPriceBookToDelete(null);
      fetchPriceBooks();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete price book');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: PriceBook) => (
        <div>
          <div className="font-medium">{row.name}</div>
          {row.description && (
            <div className="text-sm text-muted-foreground">{row.description}</div>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: PriceBook) => (
        <div className="flex gap-2">
          {row.isActive ? (
            <Badge className="bg-green-500">Active</Badge>
          ) : (
            <Badge className="bg-gray-500">Inactive</Badge>
          )}
          {row.isStandard && (
            <Badge className="bg-blue-500">Standard</Badge>
          )}
        </div>
      ),
    },
    {
      key: 'currency',
      header: 'Currency',
      render: (row: PriceBook) => (
        <div className="text-sm">{row.currency}</div>
      ),
    },
    {
      key: 'entries',
      header: 'Entries',
      render: (row: PriceBook) => (
        <div className="text-sm">
          {row._count?.entries || 0} entries
        </div>
      ),
    },
    {
      key: 'validFrom',
      header: 'Valid Period',
      render: (row: PriceBook) => (
        <div className="text-sm">
          {row.validFrom && row.validTo ? (
            <>
              {format(new Date(row.validFrom), 'MMM dd, yyyy')} - {format(new Date(row.validTo), 'MMM dd, yyyy')}
            </>
          ) : (
            <span className="text-muted-foreground">No expiry</span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: PriceBook) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:price_books:update']}>
              <DropdownMenuItem onClick={() => handleEdit(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:price_books:delete']}>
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
      <PermissionGuard requiredPermissions={['crm:price_books:view', 'crm:price_books:read']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Price Books</h1>
              <p className="text-muted-foreground">Manage product pricing catalogs</p>
            </div>
            <PermissionGuard requiredPermissions={['crm:price_books:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New Price Book
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex gap-4 items-center">
            <input
              type="text"
              placeholder="Search price books..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 max-w-sm px-3 py-2 border rounded-md"
            />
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
            data={priceBooks}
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
                  {selectedPriceBook ? 'Edit Price Book' : 'Create Price Book'}
                </DialogTitle>
                <DialogDescription>
                  {selectedPriceBook
                    ? 'Update the price book details'
                    : 'Create a new price book'}
                </DialogDescription>
              </DialogHeader>
              <PriceBookForm
                priceBook={selectedPriceBook}
                onSuccess={() => {
                  setIsDialogOpen(false);
                  setSelectedPriceBook(null);
                  fetchPriceBooks();
                }}
                onCancel={() => {
                  setIsDialogOpen(false);
                  setSelectedPriceBook(null);
                }}
              />
            </DialogContent>
          </Dialog>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Price Book</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete price book "{priceBookToDelete?.name}"? This action cannot be undone.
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

