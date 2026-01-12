import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface AuthRequest extends Request {
    userId?: string;
    githubId?: string;
}

export function authenticateToken(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    try {
        const decoded = jwt.verify(token, config.jwt.secret) as {
            userId: string;
            githubId: string;
        };

        (req as any).userId = decoded.userId;
        (req as any).githubId = decoded.githubId;

        next();
    } catch (error) {
        return res.status(403).json({ error: 'Invalid or expired token' });
    }
}
