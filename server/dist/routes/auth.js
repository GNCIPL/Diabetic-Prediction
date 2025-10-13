import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
const router = Router();
const registerSchema = z.object({
    username: z.string().min(3).max(32).regex(/^[a-zA-Z0-9_]+$/),
    displayName: z.string().min(1).max(64),
    password: z.string().min(6).max(128),
});
const loginSchema = z.object({
    username: z.string(),
    password: z.string(),
});
function signToken(userId) {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET not set');
    }
    return jwt.sign({ sub: userId }, secret, { expiresIn: '7d' });
}
router.post('/register', async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
    }
    const { username, displayName, password } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
        return res.status(409).json({ error: 'username_taken' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: { username, displayName, passwordHash },
        select: { id: true, username: true, displayName: true, createdAt: true },
    });
    const token = signToken(user.id);
    return res.status(201).json({ user, token });
});
router.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
    }
    const { username, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
        return res.status(401).json({ error: 'invalid_credentials' });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
        return res.status(401).json({ error: 'invalid_credentials' });
    }
    const token = signToken(user.id);
    return res.json({
        user: { id: user.id, username: user.username, displayName: user.displayName, createdAt: user.createdAt },
        token,
    });
});
export default router;
