
import { Request, Response } from 'express';
import { pool } from '../config/database';
import { GitHubService } from '../services/github.service';
import { LLMService } from '../services/llm.service';

export async function explainCommit(req: Request, res: Response) {
    try {
        const userId = (req as any).userId;
        const { id, sha } = req.params; // id is repo UUID from our DB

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

        // 2. Fetch commit details
        const githubService = new GitHubService(accessToken);
        // repo.full_name is like "owner/repo"
        const [owner, repoName] = repo.full_name.split('/');

        const commitData = await githubService.getCommit(owner, repoName, sha);

        // 3. Prepare data for LLM
        // Construct a diff string (simplified)
        let diffString = '';
        const filesChanged = commitData.files?.map((f: any) => {
            if (f.patch) {
                diffString += `File: ${f.filename}\n${f.patch}\n\n`;
            }
            return f.filename;
        }) || [];

        // 4. Generate explanation
        const llmService = new LLMService();
        const explanation = await llmService.explainCommit(
            commitData.message,
            diffString,
            filesChanged
        );

        res.json({
            success: true,
            data: {
                sha: commitData.sha,
                explanation
            }
        });

    } catch (error) {
        console.error('Error explaining commit:', error);
        res.status(500).json({ error: 'Failed to explain commit' });
    }
}
