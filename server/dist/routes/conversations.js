import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();
const createConversationSchema = z.object({
    isGroup: z.boolean().default(false),
    title: z.string().optional(),
    memberUsernames: z.array(z.string().min(1)).min(1),
});
router.post('/', requireAuth, async (req, res) => {
    const parsed = createConversationSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
    const { isGroup, title, memberUsernames } = parsed.data;
    const meId = req.userId;
    const members = await prisma.user.findMany({ where: { username: { in: memberUsernames } }, select: { id: true } });
    if (members.length !== memberUsernames.length)
        return res.status(400).json({ error: 'unknown_member' });
    const allMemberIds = Array.from(new Set([meId, ...members.map((m) => m.id)]));
    const conversation = await prisma.conversation.create({
        data: {
            isGroup,
            title: isGroup ? title ?? 'New group' : null,
            memberships: {
                createMany: {
                    data: allMemberIds.map((id) => ({ userId: id, role: 'member' })),
                },
            },
        },
        select: { id: true, isGroup: true, title: true, createdAt: true },
    });
    return res.status(201).json({ conversation });
});
router.get('/', requireAuth, async (req, res) => {
    const meId = req.userId;
    const conversations = await prisma.conversation.findMany({
        where: { memberships: { some: { userId: meId } } },
        orderBy: { updatedAt: 'desc' },
        select: {
            id: true,
            isGroup: true,
            title: true,
            createdAt: true,
            memberships: { select: { userId: true, user: { select: { username: true, displayName: true } } } },
            messages: { orderBy: { createdAt: 'desc' }, take: 1, select: { id: true, content: true, createdAt: true, senderId: true } },
        },
    });
    return res.json({ conversations });
});
export default router;
