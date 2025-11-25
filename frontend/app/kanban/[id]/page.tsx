'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Plus, ArrowLeft, Edit, Trash2, Calendar, User, MoreVertical } from 'lucide-react';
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

// Droppable Column Component
function DroppableColumn({ columnId, children }: { columnId: string; children: React.ReactNode }) {
  const { setNodeRef } = useDroppable({
    id: columnId,
  });

  return (
    <div ref={setNodeRef} className="shrink-0">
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
  } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Card className="mb-2 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow">
        <CardContent className="p-3">
          <div className="space-y-2">
            <div className="flex items-start justify-between">
              <h4 className="font-medium text-sm">{card.title}</h4>
              <div className="relative">
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={(e) => {
                  e.stopPropagation();
                  // Show menu
                }}>
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </div>
            </div>
            {card.description && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {card.description}
              </p>
            )}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              {card.dueDate && (
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>{format(new Date(card.dueDate), 'MMM dd')}</span>
                </div>
              )}
              {card.assignedTo && (
                <div className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  <span>{card.assignedTo.firstName}</span>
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

  const [board, setBoard] = useState<KanbanBoard | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCard, setActiveCard] = useState<KanbanCard | null>(null);
  const [isCardDialogOpen, setIsCardDialogOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<KanbanCard | null>(null);
  const [selectedColumn, setSelectedColumn] = useState<KanbanColumn | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [cardToDelete, setCardToDelete] = useState<KanbanCard | null>(null);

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

    // Check if dropped on a column or another card
    let newColumnId: string;
    if (board?.columns?.some(col => col.id === over.id)) {
      // Dropped directly on column
      newColumnId = over.id as string;
    } else {
      // Dropped on another card - find its column
      const targetCard = findCardById(over.id as string);
      if (!targetCard) return;
      newColumnId = targetCard.columnId;
    }

    if (card.columnId === newColumnId) return;

    // Find the column to determine the new order
    const newColumn = board?.columns?.find(col => col.id === newColumnId);
    if (!newColumn) return;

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
    setIsCardDialogOpen(true);
  };

  const handleEditCard = (card: KanbanCard) => {
    setSelectedCard(card);
    setSelectedColumn(board?.columns?.find(col => col.id === card.columnId) || null);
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
      dueDate: formData.get('dueDate') ? new Date(formData.get('dueDate') as string).toISOString() : undefined,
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
      fetchBoard();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save card');
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading board...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!board) {
    return (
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
    );
  }

  const allCardIds = board.columns?.flatMap(col => col.cards?.map(c => c.id) || []) || [];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.push('/kanban')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{board.name}</h1>
              {board.description && (
                <p className="text-muted-foreground mt-1">{board.description}</p>
              )}
            </div>
          </div>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 overflow-x-auto pb-4" style={{ minHeight: '600px' }}>
            {board.columns?.map((column) => {
              const columnCardIds = column.cards?.map(c => c.id) || [];
              return (
                <DroppableColumn key={column.id} columnId={column.id}>
                  <SortableContext items={columnCardIds} strategy={verticalListSortingStrategy}>
                    <div className="shrink-0 w-80 bg-muted/30 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{column.name}</h3>
                          <span className="text-sm text-muted-foreground bg-background px-2 py-0.5 rounded-full">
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
                          className="h-7 w-7 p-0"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="space-y-2 min-h-[200px]">
                        {column.cards?.map((card) => (
                          <SortableCard
                            key={card.id}
                            card={card}
                            onEdit={() => handleEditCard(card)}
                            onDelete={() => handleDeleteCard(card)}
                          />
                        ))}
                      </div>
                    </div>
                  </SortableContext>
                </DroppableColumn>
              );
            })}
          </div>
          <DragOverlay>
            {activeCard ? (
              <Card className="w-80">
                <CardContent className="p-3">
                  <h4 className="font-medium text-sm">{activeCard.title}</h4>
                </CardContent>
              </Card>
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Card Create/Edit Dialog */}
        <Dialog open={isCardDialogOpen} onOpenChange={setIsCardDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedCard ? 'Edit Card' : 'Create New Card'}</DialogTitle>
              <DialogDescription>
                {selectedCard ? 'Update card information' : 'Add a new card to this column'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCardSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Card Title <span className="text-destructive">*</span></Label>
                <Input
                  id="title"
                  name="title"
                  defaultValue={selectedCard?.title}
                  required
                  placeholder="Enter card title..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={selectedCard?.description}
                  rows={4}
                  placeholder="Enter card description..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date</Label>
                <DatePicker
                  value={selectedCard?.dueDate ? new Date(selectedCard.dueDate) : undefined}
                  onChange={(date) => {
                    const input = document.getElementById('dueDate') as HTMLInputElement;
                    if (input) {
                      input.value = date ? date.toISOString() : '';
                    }
                  }}
                />
                <input type="hidden" id="dueDate" name="dueDate" defaultValue={selectedCard?.dueDate} />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => {
                  setIsCardDialogOpen(false);
                  setSelectedCard(null);
                  setSelectedColumn(null);
                }}>
                  Cancel
                </Button>
                <Button type="submit">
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
  );
}

