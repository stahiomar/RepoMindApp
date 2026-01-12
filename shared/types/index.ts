// User types
export interface User {
    id: string;
    githubId: string;
    username: string;
    email: string;
    avatarUrl?: string;
    createdAt: Date;
    updatedAt: Date;
}

// Repository types
export interface Repository {
    id: string;
    userId: string;
    githubRepoId: number;
    name: string;
    fullName: string;
    description?: string;
    defaultBranch: string;
    isPrivate: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// Commit types
export interface Commit {
    id: string;
    digestId: string;
    sha: string;
    message: string;
    author: string;
    authorEmail: string;
    date: Date;
    filesChanged: number;
    additions: number;
    deletions: number;
    diff?: string;
    explanation?: string;
    createdAt: Date;
}

// Digest types
export interface Digest {
    id: string;
    repositoryId: string;
    date: Date;
    summary: string;
    commitCount: number;
    prCount: number;
    issueCount: number;
    highlights: string[];
    commits: Commit[];
    createdAt: Date;
}

// Pull Request types
export interface PullRequest {
    id: string;
    digestId: string;
    number: number;
    title: string;
    state: 'open' | 'closed' | 'merged';
    author: string;
    createdAt: Date;
    mergedAt?: Date;
    closedAt?: Date;
}

// Issue types
export interface Issue {
    id: string;
    digestId: string;
    number: number;
    title: string;
    state: 'open' | 'closed';
    author: string;
    labels: string[];
    createdAt: Date;
    closedAt?: Date;
}

// API Response types
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

// GitHub API types
export interface GitHubCommit {
    sha: string;
    commit: {
        message: string;
        author: {
            name: string;
            email: string;
            date: string;
        };
    };
    stats?: {
        total: number;
        additions: number;
        deletions: number;
    };
    files?: Array<{
        filename: string;
        status: string;
        additions: number;
        deletions: number;
        changes: number;
        patch?: string;
    }>;
}

// LLM types
export interface DigestPromptData {
    commits: Array<{
        message: string;
        author: string;
        filesChanged: number;
        additions: number;
        deletions: number;
    }>;
    pullRequests: Array<{
        title: string;
        state: string;
    }>;
    issues: Array<{
        title: string;
        state: string;
    }>;
}

export interface DigestSummary {
    summary: string;
    highlights: string[];
    keyChanges: string[];
}
