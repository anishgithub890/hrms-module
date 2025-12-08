'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Calendar, DollarSign, FileText } from 'lucide-react';
import { quoteApi } from '@/lib/api/quote';
import { Quote } from '@/lib/types';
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
import { QuoteForm } from '@/components/crm/quote-form';

export default function QuotesPage() {
  const { subscribe, isConnected } = useRealtime();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [quoteToDelete, setQuoteToDelete] = useState<Quote | null>(null);

  const fetchQuotes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await quoteApi.getQuotes({
        page,
        limit: 10,
        search: search || undefined,
      });
      setQuotes(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch quotes');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchQuotes();
  }, [fetchQuotes]);

  // Real-time updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('quote.created', () => {
      fetchQuotes();
    });

    const unsubscribeUpdated = subscribe('quote.updated', () => {
      fetchQuotes();
    });

    const unsubscribeDeleted = subscribe('quote.deleted', () => {
      fetchQuotes();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchQuotes]);

  const handleCreate = () => {
    setSelectedQuote(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (quote: Quote) => {
    setSelectedQuote(quote);
    setIsDialogOpen(true);
  };

  const handleDelete = (quote: Quote) => {
    setQuoteToDelete(quote);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!quoteToDelete) return;
    try {
      await quoteApi.deleteQuote(quoteToDelete.id);
      toast.success('Quote deleted successfully');
      setDeleteDialogOpen(false);
      setQuoteToDelete(null);
      fetchQuotes();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete quote');
    }
  };

  const columns = [
    {
      key: 'quoteNumber',
      header: 'Quote #',
      render: (row: Quote) => (
        <div>
          <div className="font-medium">{row.quoteNumber}</div>
          <div className="text-sm text-muted-foreground">{row.name}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Quote) => {
        const statusColors: Record<string, string> = {
          draft: 'bg-gray-500',
          sent: 'bg-blue-500',
          approved: 'bg-green-500',
          rejected: 'bg-red-500',
          accepted: 'bg-green-600',
          expired: 'bg-red-500',
          cancelled: 'bg-red-600',
        };
        return (
          <Badge className={statusColors[row.status] || 'bg-gray-500'}>
            {row.status}
          </Badge>
        );
      },
    },
    {
      key: 'validUntil',
      header: 'Valid Until',
      render: (row: Quote) => (
        <div className="flex items-center gap-1 text-sm">
          <Calendar className="h-3 w-3" />
          {format(new Date(row.validUntil), 'MMM dd, yyyy')}
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row: Quote) => (
        <div className="flex items-center gap-1 font-medium">
          <DollarSign className="h-3 w-3" />
          {row.currency} {row.finalAmount.toLocaleString()}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Quote) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEdit(row)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(row)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Quotes</h1>
            <p className="text-muted-foreground">Manage your quotes</p>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Create Quote
          </Button>
        </div>

        <DataTable
          data={quotes}
          columns={columns}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={{
            page,
            limit: 10,
            total,
            totalPages: Math.ceil(total / 10),
            onPageChange: setPage,
          }}
        />

        {/* Create/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedQuote ? 'Edit Quote' : 'Create Quote'}</DialogTitle>
              <DialogDescription>
                {selectedQuote ? 'Update quote details' : 'Create a new quote'}
              </DialogDescription>
            </DialogHeader>
            <QuoteForm
              quote={selectedQuote}
              onSuccess={() => {
                setIsDialogOpen(false);
                setSelectedQuote(null);
                fetchQuotes();
              }}
              onCancel={() => {
                setIsDialogOpen(false);
                setSelectedQuote(null);
              }}
            />
          </DialogContent>
        </Dialog>

        {/* Delete Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Quote</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{quoteToDelete?.name}"? This action cannot be undone.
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
    </MainLayout>
  );
}

