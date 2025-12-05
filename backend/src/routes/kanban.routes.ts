import { Router } from 'express';
import { KanbanController } from '../controllers/kanban.controller';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';

const router = Router();
const kanbanController = new KanbanController();

// All kanban routes require authentication
router.use(authenticate);

// ==================== BOARDS ====================
router.post('/boards', checkPermission('kanban:view'), kanbanController.createBoard.bind(kanbanController) as any);
router.get('/boards', checkPermission('kanban:read'), kanbanController.getBoards.bind(kanbanController) as any);
router.get('/boards/:id', checkPermission('kanban:read'), kanbanController.getBoardById.bind(kanbanController) as any);
router.put('/boards/:id', checkPermission('kanban:view'), kanbanController.updateBoard.bind(kanbanController) as any);
router.delete('/boards/:id', checkPermission('kanban:view'), kanbanController.deleteBoard.bind(kanbanController) as any);

// ==================== CARDS ====================
router.post('/cards', checkPermission('kanban:view'), kanbanController.createCard.bind(kanbanController) as any);
router.put('/cards/:id', checkPermission('kanban:view'), kanbanController.updateCard.bind(kanbanController) as any);
router.put('/cards/:id/move', checkPermission('kanban:view'), kanbanController.moveCard.bind(kanbanController) as any);
router.delete('/cards/:id', checkPermission('kanban:view'), kanbanController.deleteCard.bind(kanbanController) as any);

export default router;

