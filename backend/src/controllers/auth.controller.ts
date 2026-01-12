import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { pool } from '../config/database';
import { GitHubService } from '../services/github.service';

/**
 * Initiate GitHub OAuth flow
 */
export async function initiateGitHubAuth(_req: Request, res: Response) {
    const redirectUri = `https://github.com/login/oauth/authorize?client_id=${config.github.clientId}&redirect_uri=${config.github.callbackUrl}&scope=repo,user:email`;
    res.json({ redirectUri });
}

/**
 * Handle GitHub OAuth callback
 */
export async function handleGitHubCallback(req: Request, res: Response) {
    const { code } = req.query;

    if (!code) {
        return res.status(400).json({ error: 'Missing authorization code' });
    }

    try {
        // Exchange code for access token
        const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify({
                client_id: config.github.clientId,
                client_secret: config.github.clientSecret,
                code,
            }),
        });

        const tokenData = await tokenResponse.json();

        if (tokenData.error) {
            return res.status(400).json({ error: tokenData.error_description });
        }

        const accessToken = tokenData.access_token;

        // Get user info from GitHub
        const githubService = new GitHubService(accessToken);
        const userInfo = await githubService.getAuthenticatedUser();

        // Save or update user in database
        const client = await pool.connect();
        try {
            const result = await client.query(
                `INSERT INTO users (github_id, username, email, avatar_url, access_token)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (github_id) 
         DO UPDATE SET username = $2, email = $3, avatar_url = $4, access_token = $5, updated_at = NOW()
         RETURNING id, github_id, username, email, avatar_url, created_at`,
                [userInfo.githubId, userInfo.username, userInfo.email, userInfo.avatarUrl, accessToken]
            );

            const user = result.rows[0];

            // Generate JWT
            const token = jwt.sign(
                { userId: user.id, githubId: user.github_id },
                config.jwt.secret,
                { expiresIn: config.jwt.expiresIn }
            );

            // Redirect to frontend with token
            res.redirect(`${config.frontend.url}/auth/callback?token=${token}`);
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('GitHub auth error:', error);
        res.status(500).json({ error: 'Authentication failed' });
    }
}

/**
 * Get current user info
 */
export async function getCurrentUser(req: Request, res: Response) {
    try {
        const userId = (req as any).userId;

        const result = await pool.query(
            'SELECT id, github_id, username, email, avatar_url, created_at FROM users WHERE id = $1',
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ success: true, data: result.rows[0] });
    } catch (error) {
        console.error('Error getting user:', error);
        res.status(500).json({ error: 'Failed to get user' });
    }
}
