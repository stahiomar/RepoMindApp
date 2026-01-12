import { Pool } from 'pg';
import { config } from '../config';

export const pool = new Pool({
    connectionString: config.database.url,
});

// Test database connection
pool.on('connect', () => {
    console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('❌ Unexpected error on idle client', err);
    process.exit(-1);
});

// Database initialization
export async function initDatabase() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Users table
        await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        github_id VARCHAR(255) UNIQUE NOT NULL,
        username VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        avatar_url TEXT,
        access_token TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

        // Repositories table
        await client.query(`
      CREATE TABLE IF NOT EXISTS repositories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        github_repo_id BIGINT UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        description TEXT,
        default_branch VARCHAR(100) DEFAULT 'main',
        is_private BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

        // Digests table
        await client.query(`
      CREATE TABLE IF NOT EXISTS digests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        repository_id UUID REFERENCES repositories(id) ON DELETE CASCADE,
        date DATE NOT NULL,
        summary TEXT NOT NULL,
        commit_count INTEGER DEFAULT 0,
        pr_count INTEGER DEFAULT 0,
        issue_count INTEGER DEFAULT 0,
        highlights JSONB DEFAULT '[]',
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(repository_id, date)
      )
    `);

        // Commits table
        await client.query(`
      CREATE TABLE IF NOT EXISTS commits (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        digest_id UUID REFERENCES digests(id) ON DELETE CASCADE,
        sha VARCHAR(40) UNIQUE NOT NULL,
        message TEXT NOT NULL,
        author VARCHAR(255) NOT NULL,
        author_email VARCHAR(255),
        commit_date TIMESTAMP NOT NULL,
        files_changed INTEGER DEFAULT 0,
        additions INTEGER DEFAULT 0,
        deletions INTEGER DEFAULT 0,
        diff TEXT,
        explanation TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

        // Pull requests table
        await client.query(`
      CREATE TABLE IF NOT EXISTS pull_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        digest_id UUID REFERENCES digests(id) ON DELETE CASCADE,
        number INTEGER NOT NULL,
        title TEXT NOT NULL,
        state VARCHAR(20) NOT NULL,
        author VARCHAR(255) NOT NULL,
        pr_created_at TIMESTAMP NOT NULL,
        merged_at TIMESTAMP,
        closed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

        // Issues table
        await client.query(`
      CREATE TABLE IF NOT EXISTS issues (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        digest_id UUID REFERENCES digests(id) ON DELETE CASCADE,
        number INTEGER NOT NULL,
        title TEXT NOT NULL,
        state VARCHAR(20) NOT NULL,
        author VARCHAR(255) NOT NULL,
        labels JSONB DEFAULT '[]',
        issue_created_at TIMESTAMP NOT NULL,
        closed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

        // Create indexes
        await client.query('CREATE INDEX IF NOT EXISTS idx_repositories_user_id ON repositories(user_id)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_digests_repository_id ON digests(repository_id)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_digests_date ON digests(date)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_commits_digest_id ON commits(digest_id)');

        await client.query('COMMIT');
        console.log('✅ Database tables initialized successfully');
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error initializing database:', error);
        throw error;
    } finally {
        client.release();
    }
}
