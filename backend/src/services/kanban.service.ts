import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';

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

    return await this.getBoardById(board.id, companyId);
  }

  async getBoards(companyId: string, type?: string) {
    const where: any = { companyId };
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

  async getBoardById(id: string, companyId: string) {
    const board = await prisma.kanbanBoard.findFirst({
      where: { id, companyId },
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

  async updateBoard(id: string, data: any, companyId: string) {
    await this.getBoardById(id, companyId);
    return await prisma.kanbanBoard.update({
      where: { id },
      data,
      include: {
        columns: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async deleteBoard(id: string, companyId: string) {
    await this.getBoardById(id, companyId);
    await prisma.kanbanBoard.delete({ where: { id } });
  }

  async createColumn(boardId: string, data: any, companyId: string) {
    await this.getBoardById(boardId, companyId);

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
    await this.getBoardById(boardId, companyId);

    // Get max order in column
    const maxOrder = await prisma.kanbanCard.aggregate({
      where: { columnId },
      _max: { order: true },
    });

    return await prisma.kanbanCard.create({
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

    return await prisma.kanbanCard.update({
      where: { id },
      data,
      include: {
        assignedTo: true,
        createdBy: true,
      },
    });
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

    return await prisma.kanbanCard.update({
      where: { id },
      data: {
        columnId,
        order,
      },
    });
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
  }
}

