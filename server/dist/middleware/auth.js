import jwt from 'jsonwebtoken';
export function requireAuth(req, res, next) {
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
        const decoded = jwt.verify(token, secret);
        const userId = typeof decoded === 'string' ? decoded : decoded.sub;
        if (!userId)
            return res.status(401).json({ error: 'invalid_token' });
        req.userId = userId;
        return next();
    }
    catch {
        return res.status(401).json({ error: 'invalid_token' });
    }
}
