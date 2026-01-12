import { Router } from 'express';
import {
    getDigests,
    getDigest,
    generateDigest,
    explainCommit,
    getRepositoryStats,
} from '../controllers/digest.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/repository/:repositoryId', getDigests);
router.get('/repository/:repositoryId/stats', getRepositoryStats);
router.post('/repository/:repositoryId/generate', generateDigest);
router.get('/:id', getDigest);
router.post('/commit/:commitId/explain', explainCommit);

export default router;
