import { pool } from '../config/database';
import { GitHubService } from './github.service';
import { LLMService } from './llm.service';
import { config } from '../config';
import { Digest, DigestPromptData } from '../../../shared/types';

export class DigestService {
    private llmService: LLMService;

    constructor() {
        this.llmService = new LLMService();
    }

    /**
     * Generate a daily digest for a repository
     */
    async generateDailyDigest(repositoryId: string, accessToken: string): Promise<Digest> {
        const client = await pool.connect();

        try {
            // Get repository info
            const repoResult = await client.query(
                'SELECT * FROM repositories WHERE id = $1',
                [repositoryId]
            );

            if (repoResult.rows.length === 0) {
                throw new Error('Repository not found');
            }

            const repo = repoResult.rows[0];
            const [owner, repoName] = repo.full_name.split('/');

            // Calculate time range (last 24 hours)
            const until = new Date();
            const since = new Date(until.getTime() - config.digest.lookbackHours * 60 * 60 * 1000);

            // Fetch data from GitHub
            const githubService = new GitHubService(accessToken);
            const [commits, pullRequests, issues] = await Promise.all([
                githubService.getCommits(owner, repoName, since, until),
                githubService.getPullRequests(owner, repoName, since),
                githubService.getIssues(owner, repoName, since),
            ]);

            // If no activity, return early
            if (commits.length === 0 && pullRequests.length === 0 && issues.length === 0) {
                console.log('No activity found for digest');
                return this.createEmptyDigest(repositoryId, until);
            }

            // Prepare data for LLM
            const promptData: DigestPromptData = {
                commits: commits.map((c: any) => ({
                    message: c.commit.message,
                    author: c.commit.author.name,
                    filesChanged: c.files?.length || 0,
                    additions: c.stats?.additions || 0,
                    deletions: c.stats?.deletions || 0,
                })),
                pullRequests: pullRequests.map((pr: any) => ({
                    title: pr.title,
                    state: pr.state,
                })),
                issues: issues.map((issue: any) => ({
                    title: issue.title,
                    state: issue.state,
                })),
            };

            // Generate summary using LLM
            const digestSummary = await this.llmService.generateDailyDigest(promptData);

            // Save digest to database
            await client.query('BEGIN');

            const digestResult = await client.query(
                `INSERT INTO digests (repository_id, date, summary, commit_count, pr_count, issue_count, highlights)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (repository_id, date) 
         DO UPDATE SET summary = $3, commit_count = $4, pr_count = $5, issue_count = $6, highlights = $7
         RETURNING *`,
                [
                    repositoryId,
                    until.toISOString().split('T')[0],
                    digestSummary.summary,
                    commits.length,
                    pullRequests.length,
                    issues.length,
                    JSON.stringify(digestSummary.highlights),
                ]
            );

            const digest = digestResult.rows[0];

            // Save commits
            for (const commit of commits) {
                const diff = commit.files
                    ?.map((f: any) => f.patch || '')
                    .join('\n')
                    .substring(0, 10000); // Limit diff size

                await client.query(
                    `INSERT INTO commits (digest_id, sha, message, author, author_email, commit_date, files_changed, additions, deletions, diff)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (sha) DO NOTHING`,
                    [
                        digest.id,
                        commit.sha,
                        commit.commit.message,
                        commit.commit.author.name,
                        commit.commit.author.email,
                        commit.commit.author.date,
                        commit.files?.length || 0,
                        commit.stats?.additions || 0,
                        commit.stats?.deletions || 0,
                        diff,
                    ]
                );
            }

            // Save pull requests
            for (const pr of pullRequests) {
                await client.query(
                    `INSERT INTO pull_requests (digest_id, number, title, state, author, pr_created_at, merged_at, closed_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                    [
                        digest.id,
                        pr.number,
                        pr.title,
                        pr.state,
                        pr.author,
                        pr.createdAt,
                        pr.mergedAt,
                        pr.closedAt,
                    ]
                );
            }

            // Save issues
            for (const issue of issues) {
                await client.query(
                    `INSERT INTO issues (digest_id, number, title, state, author, labels, issue_created_at, closed_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                    [
                        digest.id,
                        issue.number,
                        issue.title,
                        issue.state,
                        issue.author,
                        JSON.stringify(issue.labels),
                        issue.createdAt,
                        issue.closedAt,
                    ]
                );
            }

            await client.query('COMMIT');

            return this.formatDigest(digest);
        } catch (error) {
            await client.query('ROLLBACK');
            console.error('Error generating digest:', error);
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get digests for a repository
     */
    async getDigests(repositoryId: string, limit: number = 30): Promise<Digest[]> {
        const result = await pool.query(
            `SELECT * FROM digests 
       WHERE repository_id = $1 
       ORDER BY date DESC 
       LIMIT $2`,
            [repositoryId, limit]
        );

        return result.rows.map(this.formatDigest);
    }

    /**
     * Get a single digest with all related data
     */
    async getDigestById(digestId: string): Promise<Digest | null> {
        const client = await pool.connect();

        try {
            const digestResult = await client.query(
                'SELECT * FROM digests WHERE id = $1',
                [digestId]
            );

            if (digestResult.rows.length === 0) {
                return null;
            }

            const digest = digestResult.rows[0];

            // Get commits
            const commitsResult = await client.query(
                'SELECT * FROM commits WHERE digest_id = $1 ORDER BY commit_date DESC',
                [digestId]
            );

            return {
                ...this.formatDigest(digest),
                commits: commitsResult.rows.map((c) => ({
                    id: c.id,
                    digestId: c.digest_id,
                    sha: c.sha,
                    message: c.message,
                    author: c.author,
                    authorEmail: c.author_email,
                    date: c.commit_date,
                    filesChanged: c.files_changed,
                    additions: c.additions,
                    deletions: c.deletions,
                    diff: c.diff,
                    explanation: c.explanation,
                    createdAt: c.created_at,
                })),
            };
        } finally {
            client.release();
        }
    }

    /**
     * Create an empty digest when there's no activity
     */
    private async createEmptyDigest(repositoryId: string, date: Date): Promise<Digest> {
        const dateStr = date.toISOString().split('T')[0];

        let result = await pool.query(
            `INSERT INTO digests (repository_id, date, summary, commit_count, pr_count, issue_count, highlights)
       VALUES ($1, $2, $3, 0, 0, 0, '[]')
       ON CONFLICT (repository_id, date) DO NOTHING
       RETURNING *`,
            [repositoryId, dateStr, 'No activity today']
        );

        // If no row was returned, it means it already exists. Fetch it with matching ID and date.
        if (result.rows.length === 0) {
            result = await pool.query(
                `SELECT * FROM digests WHERE repository_id = $1 AND date = $2`,
                [repositoryId, dateStr]
            );
        }

        return this.formatDigest(result.rows[0]);
    }

    /**
     * Format digest from database row
     */
    private formatDigest(row: any): Digest {
        return {
            id: row.id,
            repositoryId: row.repository_id,
            date: row.date,
            summary: row.summary,
            commitCount: row.commit_count,
            prCount: row.pr_count,
            issueCount: row.issue_count,
            highlights: row.highlights || [],
            commits: [],
            createdAt: row.created_at,
        };
    }
}
