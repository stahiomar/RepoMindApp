import { Request, Response } from 'express';
import { pool } from '../config/database';
import { GitHubService } from '../services/github.service';
import { LLMService } from '../services/llm.service';

/**
 * Get user's repositories from GitHub and sync to database
 */
export async function syncRepositories(req: Request, res: Response) {
    try {
        const userId = (req as any).userId;

        // Get user's access token
        const userResult = await pool.query(
            'SELECT access_token FROM users WHERE id = $1',
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const accessToken = userResult.rows[0].access_token;
        const githubService = new GitHubService(accessToken);

        // Fetch repositories from GitHub
        const repos = await githubService.getUserRepositories();

        // Save to database
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            for (const repo of repos) {
                await client.query(
                    `INSERT INTO repositories (user_id, github_repo_id, name, full_name, description, default_branch, is_private)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (github_repo_id) 
           DO UPDATE SET name = $3, full_name = $4, description = $5, default_branch = $6, is_private = $7, updated_at = NOW()`,
                    [
                        userId,
                        repo.githubRepoId,
                        repo.name,
                        repo.fullName,
                        repo.description,
                        repo.defaultBranch,
                        repo.isPrivate,
                    ]
                );
            }

            await client.query('COMMIT');

            res.json({ success: true, data: repos, count: repos.length });
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('Error syncing repositories:', error);
        res.status(500).json({ error: 'Failed to sync repositories' });
    }
}

/**
 * Get user's repositories from database
 */
export async function getRepositories(req: Request, res: Response) {
    try {
        const userId = (req as any).userId;

        const result = await pool.query(
            'SELECT * FROM repositories WHERE user_id = $1 ORDER BY updated_at DESC',
            [userId]
        );

        res.json({ success: true, data: result.rows });
    } catch (error) {
        console.error('Error getting repositories:', error);
        res.status(500).json({ error: 'Failed to get repositories' });
    }
}

/**
 * Get a single repository
 */
export async function getRepository(req: Request, res: Response) {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;

        const result = await pool.query(
            'SELECT * FROM repositories WHERE id = $1 AND user_id = $2',
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Repository not found' });
        }

        res.json({ success: true, data: result.rows[0] });
    } catch (error) {
        console.error('Error getting repository:', error);
        res.status(500).json({ error: 'Failed to get repository' });
    }
}

/**
 * Explain repository for onboarding
 */
export async function explainRepository(req: Request, res: Response) {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;

        // 1. Get access token and repo details
        const userResult = await pool.query(
            'SELECT access_token FROM users WHERE id = $1',
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const repoResult = await pool.query(
            'SELECT * FROM repositories WHERE id = $1 AND user_id = $2',
            [id, userId]
        );

        if (repoResult.rows.length === 0) {
            return res.status(404).json({ error: 'Repository not found' });
        }

        const accessToken = userResult.rows[0].access_token;
        const repo = repoResult.rows[0];
        const [owner, repoName] = repo.full_name.split('/');

        // 2. Fetch repo content (README + File Tree)
        const githubService = new GitHubService(accessToken);
        const { readme, fileList } = await githubService.getRepoContent(owner, repoName);

        // 3. Generate explanation
        const llmService = new LLMService();
        const explanation = await llmService.explainRepository(repo.name, readme, fileList);

        res.json({ success: true, data: { explanation } });
    } catch (error) {
        console.error('Error explaining repository:', error);
        res.status(500).json({ error: 'Failed to explain repository' });
    }
}
