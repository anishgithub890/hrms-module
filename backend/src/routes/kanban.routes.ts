import { Router } from 'express';
import { KanbanController } from '../controllers/kanban.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const kanbanController = new KanbanController();

router.use(authenticate);

router.post('/boards', kanbanController.createBoard.bind(kanbanController) as any);
router.get('/boards', kanbanController.getBoards.bind(kanbanController) as any);
router.get('/boards/:id', kanbanController.getBoardById.bind(kanbanController) as any);
router.put('/boards/:id', kanbanController.updateBoard.bind(kanbanController) as any);
router.delete('/boards/:id', kanbanController.deleteBoard.bind(kanbanController) as any);
router.post('/cards', kanbanController.createCard.bind(kanbanController) as any);
router.put('/cards/:id', kanbanController.updateCard.bind(kanbanController) as any);
router.put('/cards/:id/move', kanbanController.moveCard.bind(kanbanController) as any);
router.delete('/cards/:id', kanbanController.deleteCard.bind(kanbanController) as any);

export default router;

