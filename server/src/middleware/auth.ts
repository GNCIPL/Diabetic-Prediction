import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers['authorization'];
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'missing_token' });
  }
  const token = header.slice('Bearer '.length);
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ error: 'server_misconfigured' });
  }
  try {
    const decoded = jwt.verify(token, secret) as jwt.JwtPayload | string;
    const userId = typeof decoded === 'string' ? decoded : (decoded.sub as string | undefined);
    if (!userId) return res.status(401).json({ error: 'invalid_token' });
    req.userId = userId;
    return next();
  } catch {
    return res.status(401).json({ error: 'invalid_token' });
  }
}
