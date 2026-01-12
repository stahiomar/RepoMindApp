import { Router } from 'express';
import { syncRepositories, getRepositories, getRepository, explainRepository } from '../controllers/repository.controller';
import { explainCommit } from '../controllers/commit.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/sync', syncRepositories);
router.get('/', getRepositories);
router.get('/:id', getRepository);
router.get('/:id/explain', explainRepository);
router.get('/:id/commits/:sha/explain', explainCommit);

export default router;
