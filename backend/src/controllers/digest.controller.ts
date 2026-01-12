import { Request, Response } from 'express';
import { pool } from '../config/database';
import { DigestService } from '../services/digest.service';
import { addDigestJob } from '../jobs/daily-digest.job';
import { LLMService } from '../services/llm.service';

const digestService = new DigestService();
const llmService = new LLMService();

/**
 * Get digests for a repository
 */
export async function getDigests(req: Request, res: Response) {
    try {
        const { repositoryId } = req.params;
        const limit = parseInt(req.query.limit as string) || 30;

        const digests = await digestService.getDigests(repositoryId, limit);

        res.json({ success: true, data: digests });
    } catch (error) {
        console.error('Error getting digests:', error);
        res.status(500).json({ error: 'Failed to get digests' });
    }
}

/**
 * Get a single digest with full details
 */
export async function getDigest(req: Request, res: Response) {
    try {
        const { id } = req.params;

        const digest = await digestService.getDigestById(id);

        if (!digest) {
            return res.status(404).json({ error: 'Digest not found' });
        }

        res.json({ success: true, data: digest });
    } catch (error) {
        console.error('Error getting digest:', error);
        res.status(500).json({ error: 'Failed to get digest' });
    }
}

/**
 * Manually trigger digest generation for a repository
 */
export async function generateDigest(req: Request, res: Response) {
    try {
        const userId = (req as any).userId;
        const { repositoryId } = req.params;

        // Verify repository belongs to user
        const repoResult = await pool.query(
            'SELECT * FROM repositories WHERE id = $1 AND user_id = $2',
            [repositoryId, userId]
        );

        if (repoResult.rows.length === 0) {
            return res.status(404).json({ error: 'Repository not found' });
        }

        // Get user's access token
        const userResult = await pool.query(
            'SELECT access_token FROM users WHERE id = $1',
            [userId]
        );

        const accessToken = userResult.rows[0].access_token;

        // Add job to queue
        const job = await addDigestJob(repositoryId, accessToken);

        res.json({
            success: true,
            message: 'Digest generation started',
            jobId: job.id,
        });
    } catch (error) {
        console.error('Error generating digest:', error);
        res.status(500).json({ error: 'Failed to generate digest' });
    }
}

/**
 * Explain a specific commit
 */
export async function explainCommit(req: Request, res: Response) {
    try {
        const { commitId } = req.params;

        // Get commit from database
        const result = await pool.query(
            'SELECT * FROM commits WHERE id = $1',
            [commitId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Commit not found' });
        }

        const commit = result.rows[0];

        // If explanation already exists, return it
        if (commit.explanation) {
            return res.json({ success: true, data: { explanation: commit.explanation } });
        }

        // Generate explanation
        const filesChanged = commit.diff
            ? commit.diff.split('diff --git').length - 1
            : commit.files_changed;

        const explanation = await llmService.explainCommit(
            commit.message,
            commit.diff || '',
            [`${filesChanged} files`]
        );

        // Save explanation
        await pool.query(
            'UPDATE commits SET explanation = $1 WHERE id = $2',
            [explanation, commitId]
        );

        res.json({ success: true, data: { explanation } });
    } catch (error) {
        console.error('Error explaining commit:', error);
        res.status(500).json({ error: 'Failed to explain commit' });
    }
}

/**
 * Get statistics for a repository
 */
export async function getRepositoryStats(req: Request, res: Response) {
    try {
        const { repositoryId } = req.params;
        const days = parseInt(req.query.days as string) || 30;

        const since = new Date();
        since.setDate(since.getDate() - days);

        const result = await pool.query(
            `SELECT 
        COUNT(DISTINCT d.id) as digest_count,
        SUM(d.commit_count) as total_commits,
        SUM(d.pr_count) as total_prs,
        SUM(d.issue_count) as total_issues,
        AVG(d.commit_count) as avg_commits_per_day
       FROM digests d
       WHERE d.repository_id = $1 AND d.date >= $2`,
            [repositoryId, since.toISOString().split('T')[0]]
        );

        res.json({ success: true, data: result.rows[0] });
    } catch (error) {
        console.error('Error getting stats:', error);
        res.status(500).json({ error: 'Failed to get statistics' });
    }
}
