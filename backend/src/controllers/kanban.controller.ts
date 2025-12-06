import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { KanbanService } from '../services/kanban.service';
import { sendSuccess, sendError } from '../utils/response';

const kanbanService = new KanbanService();

export class KanbanController {
  async createBoard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const board = await kanbanService.createBoard(req.body, req.user.companyId, req.user.id);
      sendSuccess(res, board, 'Board created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getBoards(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const boards = await kanbanService.getBoards(req.user.companyId, req.user.id, req.query.type as string);
      sendSuccess(res, boards);
    } catch (error) {
      next(error);
    }
  }

  async getBoardById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const board = await kanbanService.getBoardById(req.params.id, req.user.companyId, req.user.id);
      sendSuccess(res, board);
    } catch (error) {
      next(error);
    }
  }

  async updateBoard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const board = await kanbanService.updateBoard(req.params.id, req.body, req.user.companyId, req.user.id);
      sendSuccess(res, board, 'Board updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteBoard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await kanbanService.deleteBoard(req.params.id, req.user.companyId, req.user.id);
      sendSuccess(res, null, 'Board deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async createCard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const card = await kanbanService.createCard(req.body.boardId, req.body.columnId, req.body, req.user.id, req.user.companyId);
      sendSuccess(res, card, 'Card created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async updateCard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const card = await kanbanService.updateCard(req.params.id, req.body, req.user.companyId);
      sendSuccess(res, card, 'Card updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async moveCard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const card = await kanbanService.moveCard(req.params.id, req.body.columnId, req.body.order, req.user.companyId);
      sendSuccess(res, card, 'Card moved successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteCard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await kanbanService.deleteCard(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Card deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

