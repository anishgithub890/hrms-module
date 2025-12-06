import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { WebhookService } from './webhook.service';

export class KanbanService {
  async createBoard(data: any, companyId: string, userId: string) {
    const board = await prisma.kanbanBoard.create({
      data: {
        ...data,
        companyId,
        createdById: userId,
      },
      include: {
        columns: {
          orderBy: { order: 'asc' },
        },
        cards: true,
      },
    });

    // Create default columns if none provided
    if (!data.columns || data.columns.length === 0) {
      const defaultColumns = ['To Do', 'In Progress', 'Done'];
      for (let i = 0; i < defaultColumns.length; i++) {
        await prisma.kanbanColumn.create({
          data: {
            boardId: board.id,
            name: defaultColumns[i],
            order: i,
          },
        });
      }
    }

    const result = await this.getBoardById(board.id, companyId, userId);
    
    // Emit webhook for board creation
    WebhookService.emit('kanban_board.created', 'kanban_board', result.id, companyId, result);
    
    return result;
  }

  async getBoards(companyId: string, userId: string, type?: string) {
    const where: any = { 
      companyId,
      // Show only public boards OR boards created by the current user
      OR: [
        { isPublic: true },
        { createdById: userId },
      ],
    };
    if (type) where.type = type;

    return await prisma.kanbanBoard.findMany({
      where,
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        _count: {
          select: {
            cards: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBoardById(id: string, companyId: string, userId?: string) {
    const board = await prisma.kanbanBoard.findFirst({
      where: { 
        id, 
        companyId,
        // Only allow access if board is public OR user is the creator
        ...(userId ? {
          OR: [
            { isPublic: true },
            { createdById: userId },
          ],
        } : {}),
      },
      include: {
        columns: {
          orderBy: { order: 'asc' },
          include: {
            cards: {
              orderBy: { order: 'asc' },
              include: {
                assignedTo: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                  },
                },
                createdBy: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
          },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!board) {
      throw new AppError('Kanban board not found', 404);
    }

    return board;
  }

  async updateBoard(id: string, data: any, companyId: string, userId: string) {
    const board = await this.getBoardById(id, companyId, userId);
    
    // Only the creator can update the board
    if (board.createdById !== userId) {
      throw new AppError('Only the board creator can update this board', 403);
    }
    
    const updated = await prisma.kanbanBoard.update({
      where: { id },
      data,
      include: {
        columns: {
          orderBy: { order: 'asc' },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
    
    // Emit webhook for board update
    WebhookService.emit('kanban_board.updated', 'kanban_board', updated.id, companyId, updated);
    
    return updated;
  }

  async deleteBoard(id: string, companyId: string, userId: string) {
    const board = await this.getBoardById(id, companyId, userId);
    
    // Only the creator can delete the board
    if (board.createdById !== userId) {
      throw new AppError('Only the board creator can delete this board', 403);
    }
    
    await prisma.kanbanBoard.delete({ where: { id } });
    
    // Emit webhook for board deletion
    WebhookService.emit('kanban_board.deleted', 'kanban_board', id, companyId, { id, name: board.name });
  }

  async createColumn(boardId: string, data: any, companyId: string, userId: string) {
    await this.getBoardById(boardId, companyId, userId);

    return await prisma.kanbanColumn.create({
      data: {
        ...data,
        boardId,
      },
    });
  }

  async updateColumn(id: string, data: any, companyId: string) {
    const column = await prisma.kanbanColumn.findFirst({
      where: { id },
      include: {
        board: true,
      },
    });

    if (!column || column.board.companyId !== companyId) {
      throw new AppError('Column not found', 404);
    }

    return await prisma.kanbanColumn.update({
      where: { id },
      data,
    });
  }

  async deleteColumn(id: string, companyId: string) {
    const column = await prisma.kanbanColumn.findFirst({
      where: { id },
      include: {
        board: true,
      },
    });

    if (!column || column.board.companyId !== companyId) {
      throw new AppError('Column not found', 404);
    }

    await prisma.kanbanColumn.delete({ where: { id } });
  }

  async createCard(boardId: string, columnId: string, data: any, userId: string, companyId: string) {
    await this.getBoardById(boardId, companyId, userId);

    // Get max order in column
    const maxOrder = await prisma.kanbanCard.aggregate({
      where: { columnId },
      _max: { order: true },
    });

    const card = await prisma.kanbanCard.create({
      data: {
        ...data,
        boardId,
        columnId,
        createdById: userId,
        order: (maxOrder._max.order || 0) + 1,
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
    
    // Emit webhook for card creation
    WebhookService.emit('kanban_card.created', 'kanban_card', card.id, companyId, card);
    
    return card;
  }

  async updateCard(id: string, data: any, companyId: string) {
    const card = await prisma.kanbanCard.findFirst({
      where: { id },
      include: {
        board: true,
      },
    });

    if (!card || card.board.companyId !== companyId) {
      throw new AppError('Card not found', 404);
    }

    const updated = await prisma.kanbanCard.update({
      where: { id },
      data,
      include: {
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        board: {
          select: {
            id: true,
            companyId: true,
          },
        },
      },
    });
    
    // Emit webhook for card update
    WebhookService.emit('kanban_card.updated', 'kanban_card', updated.id, companyId, updated);
    
    return updated;
  }

  async moveCard(id: string, columnId: string, order: number, companyId: string) {
    const card = await prisma.kanbanCard.findFirst({
      where: { id },
      include: {
        board: true,
      },
    });

    if (!card || card.board.companyId !== companyId) {
      throw new AppError('Card not found', 404);
    }

    // Update other cards' order in the new column
    await prisma.kanbanCard.updateMany({
      where: {
        columnId,
        order: { gte: order },
      },
      data: {
        order: { increment: 1 },
      },
    });

    const updated = await prisma.kanbanCard.update({
      where: { id },
      data: {
        columnId,
        order,
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        board: {
          select: {
            id: true,
            companyId: true,
          },
        },
      },
    });
    
    // Emit webhook for card move
    WebhookService.emit('kanban_card.moved', 'kanban_card', updated.id, companyId, updated);
    
    return updated;
  }

  async deleteCard(id: string, companyId: string) {
    const card = await prisma.kanbanCard.findFirst({
      where: { id },
      include: {
        board: true,
      },
    });

    if (!card || card.board.companyId !== companyId) {
      throw new AppError('Card not found', 404);
    }

    await prisma.kanbanCard.delete({ where: { id } });
    
    // Emit webhook for card deletion
    WebhookService.emit('kanban_card.deleted', 'kanban_card', id, companyId, { id, boardId: card.boardId });
  }
}

