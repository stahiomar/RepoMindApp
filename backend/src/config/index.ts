import dotenv from 'dotenv';

dotenv.config();

export const config = {
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',

    database: {
        url: process.env.DATABASE_URL || 'postgresql://localhost:5432/dev_second_brain',
    },

    redis: {
        url: process.env.REDIS_URL || 'redis://localhost:6379',
    },

    github: {
        clientId: process.env.GITHUB_CLIENT_ID || '',
        clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
        callbackUrl: process.env.GITHUB_CALLBACK_URL || 'http://localhost:3000/auth/github/callback',
    },

    gemini: {
        apiKey: process.env.GEMINI_API_KEY || '',
        enableMock: process.env.ENABLE_MOCK_AI === 'true',
    },

    jwt: {
        secret: process.env.JWT_SECRET || 'change-this-secret',
        expiresIn: '7d',
    },

    email: {
        apiKey: process.env.EMAIL_API_KEY || '',
        from: process.env.EMAIL_FROM || 'noreply@devsecondbrain.com',
    },

    frontend: {
        url: process.env.FRONTEND_URL || 'http://localhost:5173',
    },

    digest: {
        cronSchedule: '0 9 * * *', // 9 AM daily
        lookbackHours: 24,
    },
};
