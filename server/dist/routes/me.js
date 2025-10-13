import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();
router.get('/me', requireAuth, async (req, res) => {
    const userId = req.userId;
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, username: true, displayName: true, createdAt: true },
    });
    if (!user)
        return res.status(404).json({ error: 'not_found' });
    return res.json({ user });
});
export default router;
