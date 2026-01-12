
import Queue from 'bull';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const queue = new Queue('daily-digest', {
    redis: process.env.REDIS_URL || 'redis://localhost:6379'
});

async function clearQueue() {
    console.log('🧹 Connecting to Redis...');

    try {
        const counts = await queue.getJobCounts();
        console.log('📊 Current Job Counts:', counts);

        console.log('🗑️ Emptying queue...');
        await queue.empty();

        // Also clean failed/completed jobs to be safe
        await queue.clean(0, 'delayed');
        await queue.clean(0, 'wait');
        await queue.clean(0, 'active');
        await queue.clean(0, 'completed');
        await queue.clean(0, 'failed');

        const newCounts = await queue.getJobCounts();
        console.log('✅ Queue cleared! New counts:', newCounts);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error clearing queue:', error);
        process.exit(1);
    }
}

clearQueue();
