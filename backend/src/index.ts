import express from 'express';
import cors from 'cors';
import { config } from './config';
import { initDatabase } from './config/database';
import authRoutes from './routes/auth.routes';
import repositoryRoutes from './routes/repository.routes';
import digestRoutes from './routes/digest.routes';
import { scheduleDailyDigests } from './jobs/daily-digest.job';
import cron from 'node-cron';

const app = express();

// Middleware
app.use(cors({
    origin: config.frontend.url,
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/repositories', repositoryRoutes);
app.use('/api/digests', digestRoutes);

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        error: err.message || 'Internal server error',
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Initialize server
async function startServer() {
    try {
        // Initialize database
        console.log('🔄 Initializing database...');
        await initDatabase();

        // Schedule daily digest cron job (9 AM daily)
        console.log('📅 Setting up cron job for daily digests...');
        if (config.gemini.enableMock) {
            console.log('🤖 Mock AI Mode: ENABLED');
        } else {
            console.log('🤖 Mock AI Mode: DISABLED');
        }
        cron.schedule(config.digest.cronSchedule, () => {
            console.log('⏰ Running scheduled daily digests...');
            scheduleDailyDigests();
        });

        // Start server
        app.listen(config.port, () => {
            console.log(`
╔════════════════════════════════════════════════════════╗
║                                                        ║
║   🧠 Second Brain for Developers                      ║
║                                                        ║
║   Server running on port ${config.port}                      ║
║   Environment: ${config.nodeEnv}                    ║
║                                                        ║
║   API: http://localhost:${config.port}/api                   ║
║   Health: http://localhost:${config.port}/health             ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
      `);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully...');
    process.exit(0);
});

// Start the server
startServer();
