'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { PermissionGuard } from '@/components/auth/permission-guard';
import { Button } from '@/components/ui/button';
import { Plus, ArrowLeft, Edit, Trash2, Calendar, User, MoreVertical, GripVertical, Clock, AlertCircle, CheckCircle2, Kanban as KanbanIcon } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { kanbanApi } from '@/lib/api/kanban';
import { KanbanBoard, KanbanCard, KanbanColumn } from '@/lib/types';
import toast from 'react-hot-toast';
import { Card, CardContent } from '@/components/ui/card';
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
import { DatePicker } from '@/components/ui/date-picker';
import { format } from 'date-fns';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  useDroppable,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useAuth } from '@/hooks/use-auth';
import { useRealtime } from '@/lib/contexts/realtime-context';

// Droppable Column Component
function DroppableColumn({ columnId, children }: { columnId: string; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({
    id: columnId,
    data: {
      type: 'column',
      columnId,
    },
  });

  return (
    <div 
      ref={setNodeRef} 
      className={`shrink-0 transition-all duration-200 ${isOver ? 'ring-2 ring-primary ring-offset-2 rounded-xl scale-[1.02]' : ''}`}
    >
      {children}
    </div>
  );
}

// Sortable Card Component
function SortableCard({ card, onEdit, onDelete }: { card: KanbanCard; onEdit: () => void; onDelete: () => void }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: card.id,
    data: {
      type: 'card',
      card,
      columnId: card.columnId,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const isOverdue = card.dueDate && new Date(card.dueDate) < new Date();

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <Card className="mb-2 cursor-grab active:cursor-grabbing hover:shadow-lg transition-all duration-200 border-l-4 border-l-primary/50 bg-card/50 backdrop-blur-sm group">
        <CardContent className="p-3">
          <div className="space-y-2">
            {/* Drag Handle and Actions */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 flex-1">
                <div {...listeners} className="mt-0.5 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity">
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                </div>
                <h4 className="font-semibold text-sm leading-tight flex-1">{card.title}</h4>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(); }}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={(e) => { e.stopPropagation(); onDelete(); }}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Description */}
            {card.description && (
              <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                {card.description}
              </p>
            )}

            {/* Footer with metadata */}
            <div className="flex items-center justify-between pt-1.5 border-t">
              <div className="flex items-center gap-3">
                {card.dueDate && (
                  <div className={`flex items-center gap-1.5 text-xs ${isOverdue ? 'text-red-600 font-medium' : 'text-muted-foreground'}`}>
                    {isOverdue ? (
                      <AlertCircle className="h-3.5 w-3.5" />
                    ) : (
                      <Calendar className="h-3.5 w-3.5" />
                    )}
                    <span>{format(new Date(card.dueDate), 'MMM dd')}</span>
                  </div>
                )}
              </div>
              {card.assignedTo && (
                <div className="flex items-center gap-1.5">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                      {card.assignedTo.firstName[0]}{card.assignedTo.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


export default function KanbanBoardPage() {
  const params = useParams();
  const router = useRouter();
  const boardId = params.id as string;
  const { user } = useAuth();
  const { subscribe, isConnected } = useRealtime();

  const [board, setBoard] = useState<KanbanBoard | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCard, setActiveCard] = useState<KanbanCard | null>(null);
  const [isCardDialogOpen, setIsCardDialogOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<KanbanCard | null>(null);
  const [selectedColumn, setSelectedColumn] = useState<KanbanColumn | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [cardToDelete, setCardToDelete] = useState<KanbanCard | null>(null);
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const fetchBoard = async () => {
    setLoading(true);
    try {
      const response = await kanbanApi.getBoard(boardId);
      setBoard(response.data || null);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch board');
      router.push('/kanban');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (boardId) {
      fetchBoard();
    }
  }, [boardId]);

  // Subscribe to real-time kanban card updates
  useEffect(() => {
    if (!isConnected || !board) return;

    // Get companyId from user.companyId or user.company.id
    const userCompanyId = user?.companyId || user?.company?.id;
    
    if (!userCompanyId && !user?.isSuperAdmin) return;

    const unsubscribeCardCreated = subscribe('kanban_card.created', (event) => {
      if (!event.data) return;

      if ((user?.isSuperAdmin || event.companyId === userCompanyId) && event.data.boardId === board.id) {
        // Update board with new card
        setBoard((prev) => {
          if (!prev || !prev.columns) return prev;
          const column = prev.columns.find((col) => col.id === event.data.columnId);
          if (column) {
            return {
              ...prev,
              columns: prev.columns.map((col) =>
                col.id === event.data.columnId
                  ? { ...col, cards: [...(col.cards || []), event.data] }
                  : col
              ),
            };
          }
          return prev;
        });
        toast.success('New card created');
      }
    });

    const unsubscribeCardUpdated = subscribe('kanban_card.updated', (event) => {
      if ((user?.isSuperAdmin || event.companyId === userCompanyId) && event.data.boardId === board.id) {
        setBoard((prev) => {
          if (!prev || !prev.columns) return prev;
          return {
            ...prev,
            columns: prev.columns.map((col) => ({
              ...col,
              cards: (col.cards || []).map((card) =>
                card.id === event.entityId ? event.data : card
              ),
            })),
          };
        });
        if (selectedCard?.id === event.entityId) {
          setSelectedCard(event.data);
        }
        toast.success('Card updated');
      }
    });

    const unsubscribeCardMoved = subscribe('kanban_card.moved', (event) => {
      if ((user?.isSuperAdmin || event.companyId === userCompanyId) && event.data.boardId === board.id) {
        // Refetch board to get updated card positions
        fetchBoard();
        // Don't show toast here - the user who moved it already sees the success message from handleDragEnd
        // This real-time update is mainly for UI synchronization
      }
    });

    const unsubscribeCardDeleted = subscribe('kanban_card.deleted', (event) => {
      if ((user?.isSuperAdmin || event.companyId === userCompanyId) && event.data.boardId === board.id) {
        setBoard((prev) => {
          if (!prev || !prev.columns) return prev;
          return {
            ...prev,
            columns: prev.columns.map((col) => ({
              ...col,
              cards: (col.cards || []).filter((card) => card.id !== event.entityId),
            })),
          };
        });
        if (selectedCard?.id === event.entityId) {
          setSelectedCard(null);
          setIsCardDialogOpen(false);
        }
        toast.success('Card deleted');
      }
    });

    const unsubscribeBoardUpdated = subscribe('kanban_board.updated', (event) => {
      if ((user?.isSuperAdmin || event.companyId === userCompanyId) && event.entityId === board.id) {
        setBoard((prev) => (prev ? { ...prev, ...event.data } : null));
        toast.success('Board updated');
      }
    });

    return () => {
      unsubscribeCardCreated();
      unsubscribeCardUpdated();
      unsubscribeCardMoved();
      unsubscribeCardDeleted();
      unsubscribeBoardUpdated();
    };
  }, [isConnected, subscribe, user?.companyId, user?.company?.id, user?.isSuperAdmin, board, selectedCard]);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const card = findCardById(active.id as string);
    setActiveCard(card || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);

    if (!over) return;

    const cardId = active.id as string;
    const card = findCardById(cardId);
    if (!card) return;

    // Get the data from the over element
    const overData = over.data.current;
    let newColumnId: string | null = null;

    // Check if dropped on a column (from droppable data)
    if (overData?.type === 'column' && overData?.columnId) {
      newColumnId = overData.columnId;
    } 
    // Check if dropped on another card - use its columnId from data
    else if (overData?.type === 'card' && overData?.columnId) {
      newColumnId = overData.columnId;
    }
    // Fallback: Check if dropped directly on column ID
    else if (board?.columns?.some(col => col.id === over.id)) {
      newColumnId = over.id as string;
    } 
    // Last fallback: find card by ID and get its column
    else {
      const targetCard = findCardById(over.id as string);
      if (targetCard) {
        newColumnId = targetCard.columnId;
      }
    }

    // If we couldn't determine the column, don't do anything
    if (!newColumnId) {
      return;
    }

    // If dropped in the same column, don't do anything
    if (card.columnId === newColumnId) {
      return;
    }

    // Find the column to determine the new order
    const newColumn = board?.columns?.find(col => col.id === newColumnId);
    if (!newColumn) {
      return;
    }

    // Calculate new order (append to end)
    const newOrder = (newColumn.cards?.length || 0) + 1;

    try {
      await kanbanApi.moveCard(cardId, newColumnId, newOrder);
      toast.success('Card moved successfully');
      fetchBoard();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to move card');
      fetchBoard(); // Refresh to revert UI
    }
  };

  const findCardById = (id: string): KanbanCard | undefined => {
    if (!board?.columns) return undefined;
    for (const column of board.columns) {
      const card = column.cards?.find(c => c.id === id);
      if (card) return card;
    }
    return undefined;
  };

  const handleAddCard = (column: KanbanColumn) => {
    setSelectedColumn(column);
    setSelectedCard(null);
    setDueDate(undefined);
    setIsCardDialogOpen(true);
  };

  const handleEditCard = (card: KanbanCard) => {
    setSelectedCard(card);
    setSelectedColumn(board?.columns?.find(col => col.id === card.columnId) || null);
    setDueDate(card.dueDate ? new Date(card.dueDate) : undefined);
    setIsCardDialogOpen(true);
  };

  const handleDeleteCard = (card: KanbanCard) => {
    setCardToDelete(card);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!cardToDelete) return;

    try {
      await kanbanApi.deleteCard(cardToDelete.id);
      toast.success('Card deleted successfully');
      setDeleteDialogOpen(false);
      setCardToDelete(null);
      fetchBoard();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete card');
    }
  };

  const handleCardSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedColumn) return;

    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      dueDate: dueDate ? dueDate.toISOString() : undefined,
      boardId: boardId,
      columnId: selectedColumn.id,
    };

    try {
      if (selectedCard) {
        await kanbanApi.updateCard(selectedCard.id, data);
        toast.success('Card updated successfully');
      } else {
        await kanbanApi.createCard(data);
        toast.success('Card created successfully');
      }
      setIsCardDialogOpen(false);
      setSelectedCard(null);
      setSelectedColumn(null);
      setDueDate(undefined);
      fetchBoard();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save card');
    }
  };

  if (loading) {
    return (
      <PermissionGuard requiredPermissions={['kanban:view', 'kanban:read']}>
        <MainLayout>
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading board...</p>
            </div>
          </div>
        </MainLayout>
      </PermissionGuard>
    );
  }

  if (!board) {
    return (
      <PermissionGuard requiredPermissions={['kanban:view', 'kanban:read']}>
        <MainLayout>
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <p className="text-muted-foreground">Board not found</p>
              <Button onClick={() => router.push('/kanban')} className="mt-4">
                Back to Boards
              </Button>
            </div>
          </div>
        </MainLayout>
      </PermissionGuard>
    );
  }

  const allCardIds = board.columns?.flatMap(col => col.cards?.map(c => c.id) || []) || [];

  return (
    <PermissionGuard requiredPermissions={['kanban:view', 'kanban:read']}>
      <MainLayout>
      <div className="space-y-6">
        {/* Header with gradient background */}
        <div className="relative overflow-hidden rounded-xl bg-linear-to-r from-primary/10 via-primary/5 to-transparent border p-6 mb-6">
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => router.push('/kanban')} className="hover:bg-background/80">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-xs text-muted-foreground">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <KanbanIcon className="h-5 w-5 text-primary" />
                  </div>
                  <h1 className="text-3xl font-bold tracking-tight">{board.name}</h1>
                </div>
                {board.description && (
                  <p className="text-muted-foreground ml-12">{board.description}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-background/80">
                {board.columns?.reduce((sum, col) => sum + (col.cards?.length || 0), 0) || 0} Total Cards
              </Badge>
            </div>
          </div>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className={`flex gap-5 pb-6 px-1 ${(board.columns?.length || 0) > 4 ? 'overflow-x-auto' : 'justify-between'} w-full`} style={{ minHeight: '700px' }}>
            {board.columns?.map((column, index) => {
              const columnCardIds = column.cards?.map(c => c.id) || [];
              const columnColors = [
                'from-blue-500/10 to-blue-600/5 border-blue-200/50',
                'from-purple-500/10 to-purple-600/5 border-purple-200/50',
                'from-green-500/10 to-green-600/5 border-green-200/50',
                'from-orange-500/10 to-orange-600/5 border-orange-200/50',
                'from-pink-500/10 to-pink-600/5 border-pink-200/50',
                'from-cyan-500/10 to-cyan-600/5 border-cyan-200/50',
              ];
              const colorClass = columnColors[index % columnColors.length];
              const columnCount = board.columns?.length || 1;
              const shouldFillSpace = columnCount <= 4;
              
              return (
                <DroppableColumn key={column.id} columnId={column.id}>
                  <div className={`${shouldFillSpace ? 'flex-1' : 'shrink-0'} min-w-80 max-w-80 bg-linear-to-b ${colorClass} rounded-xl p-5 border-2 shadow-sm hover:shadow-md transition-all duration-200 h-full`}>
                    {/* Column Header */}
                    <div className="flex items-center justify-between mb-5 pb-3 border-b border-border/50">
                      <div className="flex items-center gap-3">
                        <div className={`h-2 w-2 rounded-full ${column.color || 'bg-primary'}`} style={{ backgroundColor: column.color || undefined }} />
                        <h3 className="font-bold text-base">{column.name}</h3>
                        <span className="text-xs font-semibold text-muted-foreground bg-background/80 px-2.5 py-1 rounded-full border">
                          {column.cards?.length || 0}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddCard(column);
                        }}
                        className="h-8 w-8 p-0 hover:bg-background/80 rounded-lg"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Cards Container - Droppable area */}
                    <SortableContext items={columnCardIds} strategy={verticalListSortingStrategy}>
                      <div className="space-y-0 min-h-[400px]">
                        {column.cards && column.cards.length > 0 ? (
                          column.cards.map((card) => (
                            <SortableCard
                              key={card.id}
                              card={card}
                              onEdit={() => handleEditCard(card)}
                              onDelete={() => handleDeleteCard(card)}
                            />
                          ))
                        ) : (
                          <div className="flex flex-col items-center justify-center h-[400px] text-center p-6 border-2 border-dashed border-border/50 rounded-lg bg-background/30 pointer-events-none">
                            <div className="rounded-full bg-muted p-3 mb-3">
                              <Plus className="h-6 w-6 text-muted-foreground" />
                            </div>
                            <p className="text-sm font-medium text-muted-foreground mb-1">No cards yet</p>
                            <p className="text-xs text-muted-foreground mb-4">Drag a card here or click + to add</p>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddCard(column);
                              }}
                              className="text-xs pointer-events-auto"
                            >
                              <Plus className="h-3 w-3 mr-1" />
                              Add Card
                            </Button>
                          </div>
                        )}
                      </div>
                    </SortableContext>
                  </div>
                </DroppableColumn>
              );
            })}
          </div>
          <DragOverlay>
            {activeCard ? (
              <Card className="w-80 shadow-2xl border-2 border-primary/50 rotate-2">
                <CardContent className="p-4 bg-linear-to-br from-background to-muted/50">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <h4 className="font-semibold text-sm">{activeCard.title}</h4>
                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                    </div>
                    {activeCard.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {activeCard.description}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Card Create/Edit Dialog */}
        <Dialog open={isCardDialogOpen} onOpenChange={setIsCardDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-primary/10">
                  <KanbanIcon className="h-5 w-5 text-primary" />
                </div>
                {selectedCard ? 'Edit Card' : 'Create New Card'}
              </DialogTitle>
              <DialogDescription>
                {selectedCard ? 'Update card information' : `Add a new card to "${selectedColumn?.name}" column`}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCardSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-semibold">
                  Card Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  name="title"
                  defaultValue={selectedCard?.title}
                  required
                  placeholder="Enter a descriptive title for this card..."
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-semibold">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={selectedCard?.description}
                  rows={5}
                  placeholder="Add details, notes, or requirements for this card..."
                  className="resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dueDate" className="text-sm font-semibold">Due Date</Label>
                  <DatePicker
                    value={dueDate}
                    onChange={(date) => {
                      setDueDate(date || undefined);
                    }}
                  />
                </div>
                {selectedColumn && (
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">Column</Label>
                    <div className="h-11 flex items-center px-3 rounded-md border bg-muted/50">
                      <span className="text-sm font-medium">{selectedColumn.name}</span>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setIsCardDialogOpen(false);
                    setSelectedCard(null);
                    setSelectedColumn(null);
                    setDueDate(undefined);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" className="min-w-[120px]">
                  {selectedCard ? 'Update Card' : 'Create Card'}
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
                This action cannot be undone. This will permanently delete the card
                {cardToDelete && ` "${cardToDelete.title}"`}.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setCardToDelete(null)}>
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

