import { Router } from 'express';
import { initiateGitHubAuth, handleGitHubCallback, getCurrentUser } from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.get('/github', initiateGitHubAuth);
router.get('/github/callback', handleGitHubCallback);

// Protected routes
router.get('/me', authenticateToken, getCurrentUser);

export default router;
