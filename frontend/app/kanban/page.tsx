'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { PermissionGuard } from '@/components/auth/permission-guard';
import { Button } from '@/components/ui/button';
import { Plus, Kanban as KanbanIcon, MoreVertical, Edit, Trash2, Settings, User } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { kanbanApi } from '@/lib/api/kanban';
import { KanbanBoard } from '@/lib/types';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useRealtime } from '@/lib/contexts/realtime-context';

export default function KanbanPage() {
  const { user } = useAuth();
  const { subscribe, isConnected } = useRealtime();
  const [boards, setBoards] = useState<KanbanBoard[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedBoard, setSelectedBoard] = useState<KanbanBoard | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [boardToDelete, setBoardToDelete] = useState<KanbanBoard | null>(null);
  const [filterType, setFilterType] = useState<string>('');

  const fetchBoards = async () => {
    setLoading(true);
    try {
      const response = await kanbanApi.getBoards(filterType || undefined);
      setBoards(response.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch boards');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoards();
  }, [filterType]);

  // Subscribe to real-time kanban board updates
  useEffect(() => {
    if (!isConnected) return;

    // Get companyId from user.companyId or user.company.id
    const userCompanyId = user?.companyId || user?.company?.id;
    
    if (!userCompanyId && !user?.isSuperAdmin) return;

    const unsubscribeCreated = subscribe('kanban_board.created', (event) => {
      if (!event.data) return;

      if (user?.isSuperAdmin || event.companyId === userCompanyId) {
        setBoards((prev) => {
          if (prev.find((b) => b.id === event.entityId)) return prev;
          return [event.data, ...prev];
        });
        toast.success('New kanban board created');
      }
    });

    const unsubscribeUpdated = subscribe('kanban_board.updated', (event) => {
      if (user?.isSuperAdmin || event.companyId === userCompanyId) {
        setBoards((prev) =>
          prev.map((b) => (b.id === event.entityId ? event.data : b))
        );
        if (selectedBoard?.id === event.entityId) {
          setSelectedBoard(event.data);
        }
        toast.success('Kanban board updated');
      }
    });

    const unsubscribeDeleted = subscribe('kanban_board.deleted', (event) => {
      if (user?.isSuperAdmin || event.companyId === userCompanyId) {
        setBoards((prev) => prev.filter((b) => b.id !== event.entityId));
        if (selectedBoard?.id === event.entityId) {
          setSelectedBoard(null);
          setIsDialogOpen(false);
        }
        toast.success('Kanban board deleted');
      }
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, user?.companyId, user?.company?.id, user?.isSuperAdmin, selectedBoard]);

  const handleDeleteClick = (board: KanbanBoard) => {
    setBoardToDelete(board);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!boardToDelete) return;

    try {
      await kanbanApi.deleteBoard(boardToDelete.id);
      toast.success('Board deleted successfully');
      setDeleteDialogOpen(false);
      setBoardToDelete(null);
      fetchBoards();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete board');
    }
  };

  const handleCreate = () => {
    setSelectedBoard(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (board: KanbanBoard) => {
    setSelectedBoard(board);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedBoard(null);
    fetchBoards();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      type: formData.get('type') as string,
      isPublic: formData.get('isPublic') === 'true',
    };

    try {
      if (selectedBoard) {
        await kanbanApi.updateBoard(selectedBoard.id, data);
        toast.success('Board updated successfully');
      } else {
        await kanbanApi.createBoard(data);
        toast.success('Board created successfully');
      }
      handleDialogClose();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save board');
    }
  };

  const boardTypes = [
    { value: 'deal', label: 'Deals', color: 'bg-blue-100 text-blue-800' },
    { value: 'task', label: 'Tasks', color: 'bg-green-100 text-green-800' },
    { value: 'lead', label: 'Leads', color: 'bg-purple-100 text-purple-800' },
    { value: 'custom', label: 'Custom', color: 'bg-gray-100 text-gray-800' },
  ];

  return (
    <PermissionGuard requiredPermissions={['kanban:view', 'kanban:read']}>
      <MainLayout>
        <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">Kanban Boards</h1>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-xs text-muted-foreground">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>
            </div>
            <p className="text-muted-foreground mt-1">
              Organize and manage your work with visual boards
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={filterType || 'all'} onValueChange={(value) => setFilterType(value === 'all' ? '' : value)}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {boardTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleCreate} size="lg">
              <Plus className="mr-2 h-4 w-4" />
              Create Board
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading boards...</p>
            </div>
          </div>
        ) : boards.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center h-64">
              <KanbanIcon className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No boards yet</h3>
              <p className="text-muted-foreground mb-4">Create your first kanban board to get started</p>
              <Button onClick={handleCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Create Board
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {boards.map((board) => {
              const typeConfig = boardTypes.find(t => t.value === board.type) || boardTypes[3];
              return (
                <Card 
                  key={board.id} 
                  className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/20 overflow-hidden relative"
                >
                  {/* Gradient Header */}
                  <div className={`h-2 bg-linear-to-r ${typeConfig.color.split(' ')[0].replace('bg-', 'from-')} ${typeConfig.color.split(' ')[0].replace('bg-', 'to-')} opacity-60`} />
                  
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2.5 mb-2">
                          <div className="p-1.5 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                            <KanbanIcon className="h-4 w-4 text-primary" />
                          </div>
                          <span className="text-lg">{board.name}</span>
                        </CardTitle>
                        <CardDescription className="text-sm line-clamp-2">
                          {board.description || 'No description provided'}
                        </CardDescription>
                      </div>
                      {/* Only show actions menu if user is the creator */}
                      {board.createdById === user?.id && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleEdit(board)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleDeleteClick(board)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Badge className={`${typeConfig.color} font-semibold`}>
                          {typeConfig.label}
                        </Badge>
                        {board.isPublic && (
                          <Badge variant="outline" className="bg-background">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500 mr-1.5" />
                            Public
                          </Badge>
                        )}
                      </div>
                      
                      {/* Stats */}
                      <div className="grid grid-cols-2 gap-3 p-3 bg-muted/50 rounded-lg">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Total Cards</p>
                          <p className="text-2xl font-bold">{board._count?.cards || 0}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Created</p>
                          <p className="text-sm font-medium">
                            {format(new Date(board.createdAt), 'MMM dd, yyyy')}
                          </p>
                        </div>
                      </div>

                      {board.createdBy && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <User className="h-4 w-4" />
                          <span>{board.createdBy.firstName} {board.createdBy.lastName}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 pt-3 border-t">
                        <Link href={`/kanban/${board.id}`} className="flex-1">
                          <Button variant="default" className="w-full font-semibold">
                            Open Board
                          </Button>
                        </Link>
                        {/* Only show edit/delete buttons if user is the creator */}
                        {board.createdById === user?.id && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(board)}
                              className="hover:bg-muted"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteClick(board)}
                              className="hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Create/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedBoard ? 'Edit Board' : 'Create New Board'}</DialogTitle>
              <DialogDescription>
                {selectedBoard ? 'Update board information' : 'Create a new kanban board to organize your work'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Board Name <span className="text-destructive">*</span></Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={selectedBoard?.name}
                  required
                  placeholder="e.g., Sales Pipeline, Project Tasks"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={selectedBoard?.description}
                  rows={3}
                  placeholder="Describe what this board is for..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Board Type <span className="text-destructive">*</span></Label>
                <Select
                  name="type"
                  defaultValue={selectedBoard?.type || 'custom'}
                  required
                >
                  <SelectTrigger id="type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {boardTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* Only show public checkbox if user is the creator */}
              {(!selectedBoard || selectedBoard.createdById === user?.id) && (
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isPublic"
                    name="isPublic"
                    value="true"
                    defaultChecked={selectedBoard?.isPublic}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor="isPublic" className="font-normal">
                    Make this board public
                  </Label>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={handleDialogClose}>
                  Cancel
                </Button>
                <Button type="submit">
                  {selectedBoard ? 'Update Board' : 'Create Board'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the board
                {boardToDelete && ` "${boardToDelete.name}"`} and all its cards.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setBoardToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      </MainLayout>
    </PermissionGuard>
  );
}

