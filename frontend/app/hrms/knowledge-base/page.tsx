'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, BookOpen, Eye } from 'lucide-react';
import { knowledgeBaseApi } from '@/lib/api/knowledge-base';
import { KnowledgeBaseArticle } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import toast from 'react-hot-toast';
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
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';

export default function KnowledgeBasePage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  
  const [articles, setArticles] = useState<KnowledgeBaseArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: string; name: string } | null>(null);

  const fetchArticles = useCallback(async () => {
    if (!hasAnyPermission(['hrms:knowledge_base:view', 'hrms:knowledge_base:read'])) {
      setArticles([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await knowledgeBaseApi.getArticles({
        page,
        limit: 10,
        search: search || undefined,
      });
      setArticles(response.articles || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch articles');
    } finally {
      setLoading(false);
    }
  }, [page, search, hasAnyPermission]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('knowledge_base.created', () => {
      fetchArticles();
    });
    const unsubscribeUpdated = subscribe('knowledge_base.updated', () => {
      fetchArticles();
    });
    const unsubscribeDeleted = subscribe('knowledge_base.deleted', () => {
      fetchArticles();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchArticles]);

  const handleDelete = (article: KnowledgeBaseArticle) => {
    setItemToDelete({
      id: article.id,
      name: article.title,
    });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await knowledgeBaseApi.deleteArticle(itemToDelete.id);
      toast.success('Article deleted successfully');
      fetchArticles();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete article');
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Title',
      accessor: 'title',
      render: (row: KnowledgeBaseArticle) => (
        <div>
          <div className="font-medium">{row.title}</div>
          {row.tags && row.tags.length > 0 && (
            <div className="flex gap-1 mt-1">
              {row.tags.slice(0, 3).map((tag, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      accessor: 'category',
      render: (row: KnowledgeBaseArticle) => (
        <Badge variant="outline">{row.category}</Badge>
      ),
    },
    {
      key: 'views',
      header: 'Views',
      accessor: 'views',
      render: (row: KnowledgeBaseArticle) => row.views,
    },
    {
      key: 'helpful',
      header: 'Helpful',
      accessor: 'helpful',
      render: (row: KnowledgeBaseArticle) => row.helpful,
    },
    {
      key: 'isPublished',
      header: 'Status',
      accessor: 'isPublished',
      render: (row: KnowledgeBaseArticle) => (
        <Badge variant={row.isPublished ? 'default' : 'secondary'}>
          {row.isPublished ? 'Published' : 'Draft'}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      accessor: 'createdAt',
      render: (row: KnowledgeBaseArticle) => formatDateToLocalString(new Date(row.createdAt)),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: KnowledgeBaseArticle) => (
        <PermissionGuard requiredPermissions={['hrms:knowledge_base:update', 'hrms:knowledge_base:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:knowledge_base:view']}>
                <DropdownMenuItem onClick={() => {
                  toast('Article view coming soon');
                }}>
                  <Eye className="mr-2 h-4 w-4" />
                  View
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:knowledge_base:delete']}>
                <DropdownMenuItem
                  onClick={() => handleDelete(row)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </PermissionGuard>
            </DropdownMenuContent>
          </DropdownMenu>
        </PermissionGuard>
      ),
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Knowledge Base</h1>
            <p className="text-muted-foreground">Manage knowledge base articles and documentation</p>
          </div>
          <PermissionGuard requiredPermissions={['hrms:knowledge_base:create']}>
            <Button onClick={() => toast('Article creation coming soon')}>
              <Plus className="mr-2 h-4 w-4" />
              Create Article
            </Button>
          </PermissionGuard>
        </div>

        <div className="flex gap-4">
          <Input
            placeholder="Search articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        <PermissionGuard requiredPermissions={['hrms:knowledge_base:view', 'hrms:knowledge_base:read']}>
          <DataTable
            columns={columns}
            data={articles}
            loading={loading}
            pagination={{
              page,
              limit: 10,
              total,
              totalPages: Math.ceil(total / 10),
              onPageChange: setPage,
            }}
          />
        </PermissionGuard>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Article</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete <strong>{itemToDelete?.name}</strong>? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}

