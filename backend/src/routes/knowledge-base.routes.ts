import { Router } from 'express';
import { KnowledgeBaseController } from '../controllers/knowledge-base.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new KnowledgeBaseController();

router.use(authenticate);

router.post('/', controller.createKnowledgeBaseArticle.bind(controller) as any);
router.get('/', controller.getKnowledgeBaseArticles.bind(controller) as any);
router.get('/:id', controller.getKnowledgeBaseArticleById.bind(controller) as any);
router.put('/:id', controller.updateKnowledgeBaseArticle.bind(controller) as any);
router.delete('/:id', controller.deleteKnowledgeBaseArticle.bind(controller) as any);
router.post('/:id/helpful', controller.markKnowledgeBaseArticleHelpful.bind(controller) as any);

export default router;

