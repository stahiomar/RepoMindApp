import Queue, { Job } from 'bull';
import { config } from '../config';
import { DigestService } from '../services/digest.service';
import { pool } from '../config/database';

// Create Bull queue
export const digestQueue = new Queue('daily-digest', config.redis.url);

// Job processor
digestQueue.process(async (job: Job) => {
    const { repositoryId, accessToken } = job.data;

    console.log(`🔄 Processing daily digest for repository ${repositoryId}`);

    const digestService = new DigestService();

    try {
        const digest = await digestService.generateDailyDigest(repositoryId, accessToken);
        console.log(`✅ Digest generated successfully: ${digest.id}`);
        return { success: true, digestId: digest.id };
    } catch (error) {
        console.error(`❌ Error generating digest:`, error);
        throw error;
    }
});

// Event listeners
digestQueue.on('completed', (job, result) => {
    console.log(`✅ Job ${job.id} completed:`, result);
});

digestQueue.on('failed', (job, err) => {
    console.error(`❌ Job ${job?.id} failed:`, err);
});

/**
 * Schedule daily digest jobs for all active repositories
 */
export async function scheduleDailyDigests() {
    console.log('📅 Scheduling daily digests for all repositories...');

    const client = await pool.connect();

    try {
        // Get all repositories with their user's access token
        const result = await client.query(`
      SELECT r.id as repository_id, u.access_token
      FROM repositories r
      JOIN users u ON r.user_id = u.id
      WHERE u.access_token IS NOT NULL
    `);

        for (const row of result.rows) {
            await digestQueue.add(
                {
                    repositoryId: row.repository_id,
                    accessToken: row.access_token,
                },
                {
                    attempts: 3,
                    backoff: {
                        type: 'exponential',
                        delay: 2000,
                    },
                }
            );
        }

        console.log(`✅ Scheduled ${result.rows.length} digest jobs`);
    } catch (error) {
        console.error('❌ Error scheduling digests:', error);
    } finally {
        client.release();
    }
}

/**
 * Add a single digest job
 */
export async function addDigestJob(repositoryId: string, accessToken: string) {
    return digestQueue.add(
        { repositoryId, accessToken },
        {
            attempts: 3,
            backoff: {
                type: 'exponential',
                delay: 2000,
            },
        }
    );
}
