import { Octokit } from '@octokit/rest';
import { GitHubCommit } from '../../../shared/types';

export class GitHubService {
    private octokit: Octokit;

    constructor(accessToken: string) {
        this.octokit = new Octokit({
            auth: accessToken,
        });
    }

    /**
     * Get authenticated user info
     */
    async getAuthenticatedUser() {
        const { data } = await this.octokit.users.getAuthenticated();
        return {
            githubId: data.id.toString(),
            username: data.login,
            email: data.email,
            avatarUrl: data.avatar_url,
        };
    }

    /**
     * Get user's repositories
     */
    async getUserRepositories() {
        const { data } = await this.octokit.repos.listForAuthenticatedUser({
            sort: 'updated',
            per_page: 100,
        });

        return data.map((repo: any) => ({
            githubRepoId: repo.id,
            name: repo.name,
            fullName: repo.full_name,
            description: repo.description || undefined,
            defaultBranch: repo.default_branch,
            isPrivate: repo.private,
        }));
    }

    /**
     * Get commits for a repository within a time range
     */
    async getCommits(
        owner: string,
        repo: string,
        since: Date,
        until?: Date
    ): Promise<GitHubCommit[]> {
        const params: any = {
            owner,
            repo,
            since: since.toISOString(),
            per_page: 100,
        };

        if (until) {
            params.until = until.toISOString();
        }

        const { data } = await this.octokit.repos.listCommits(params);

        // Fetch detailed commit info including stats and diffs
        const detailedCommits = await Promise.all(
            data.map(async (commit: any) => {
                try {
                    const { data: detailedCommit } = await this.octokit.repos.getCommit({
                        owner,
                        repo,
                        ref: commit.sha,
                    });

                    return {
                        sha: detailedCommit.sha,
                        commit: {
                            message: detailedCommit.commit.message,
                            author: {
                                name: detailedCommit.commit.author?.name || 'Unknown',
                                email: detailedCommit.commit.author?.email || '',
                                date: detailedCommit.commit.author?.date || new Date().toISOString(),
                            },
                        },
                        stats: detailedCommit.stats,
                        files: detailedCommit.files,
                    };
                } catch (error) {
                    console.error(`Error fetching commit ${commit.sha}:`, error);
                    return {
                        sha: commit.sha,
                        commit: {
                            message: commit.commit.message,
                            author: {
                                name: commit.commit.author?.name || 'Unknown',
                                email: commit.commit.author?.email || '',
                                date: commit.commit.author?.date || new Date().toISOString(),
                            },
                        },
                    };
                }
            })
        );

        return detailedCommits;
    }

    /**
     * Get pull requests for a repository
     */
    async getPullRequests(
        owner: string,
        repo: string,
        since: Date,
        state: 'open' | 'closed' | 'all' = 'all'
    ) {
        const { data } = await this.octokit.pulls.list({
            owner,
            repo,
            state,
            sort: 'updated',
            direction: 'desc',
            per_page: 100,
        });

        // Filter by date
        return data
            .filter((pr: any) => new Date(pr.updated_at) >= since)
            .map((pr: any) => ({
                number: pr.number,
                title: pr.title,
                state: pr.merged_at ? 'merged' : pr.state,
                author: pr.user?.login || 'Unknown',
                createdAt: new Date(pr.created_at),
                mergedAt: pr.merged_at ? new Date(pr.merged_at) : undefined,
                closedAt: pr.closed_at ? new Date(pr.closed_at) : undefined,
            }));
    }

    /**
     * Get issues for a repository
     */
    async getIssues(
        owner: string,
        repo: string,
        since: Date,
        state: 'open' | 'closed' | 'all' = 'all'
    ) {
        const { data } = await this.octokit.issues.listForRepo({
            owner,
            repo,
            state,
            since: since.toISOString(),
            per_page: 100,
        });

        // Filter out pull requests (GitHub API returns PRs as issues)
        return data
            .filter((issue: any) => !issue.pull_request)
            .map((issue: any) => ({
                number: issue.number,
                title: issue.title,
                state: issue.state,
                author: issue.user?.login || 'Unknown',
                labels: issue.labels.map((label: any) =>
                    typeof label === 'string' ? label : label.name || ''
                ),
                createdAt: new Date(issue.created_at),
                closedAt: issue.closed_at ? new Date(issue.closed_at) : undefined,
            }));
    }

    /**
     * Get repository info
     */
    async getRepository(owner: string, repo: string) {
        const { data } = await this.octokit.repos.get({
            owner,
            repo,
        });

        return {
            githubRepoId: data.id,
            name: data.name,
            fullName: data.full_name,
            description: data.description || undefined,
            defaultBranch: data.default_branch,
            isPrivate: data.private,
        };
    }
    /**
     * Get a single commit by SHA
     */
    async getCommit(owner: string, repo: string, sha: string) {
        const { data } = await this.octokit.repos.getCommit({
            owner,
            repo,
            ref: sha,
        });

        return {
            sha: data.sha,
            message: data.commit.message,
            author: data.commit.author?.name || 'Unknown',
            date: data.commit.author?.date,
            stats: data.stats,
            files: data.files,
        };
    }
    /**
     * Get repository content for explanation (README + File list)
     */
    async getRepoContent(owner: string, repo: string) {
        try {
            // 1. Get README
            let readmeContent = '';
            try {
                const { data: readme } = await this.octokit.repos.getReadme({
                    owner,
                    repo,
                    mediaType: 'application/vnd.github.raw',
                });
                readmeContent = String(readme);
            } catch (e) {
                console.warn('No README found');
            }

            // 2. Get Root Files
            const { data: files } = await this.octokit.repos.getContent({
                owner,
                repo,
                path: '',
            });

            const fileList = Array.isArray(files)
                ? files.map((f: any) => `${f.type === 'dir' ? '📁' : '📄'} ${f.name}`).join('\n')
                : 'Unable to list files';

            return {
                readme: readmeContent,
                fileList
            };
        } catch (error) {
            console.error('Error fetching repo content:', error);
            throw error;
        }
    }
}
