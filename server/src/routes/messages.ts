import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.js';
import { getIO } from '../lib/io.js';

const router = Router();

const sendMessageSchema = z.object({
  content: z.string().min(1).max(4000),
});

router.get('/:conversationId', requireAuth, async (req: AuthenticatedRequest, res) => {
  const meId = req.userId!;
  const { conversationId } = req.params as { conversationId: string };
  const member = await prisma.membership.findFirst({ where: { conversationId, userId: meId } });
  if (!member) return res.status(403).json({ error: 'forbidden' });
  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
    select: { id: true, content: true, createdAt: true, senderId: true },
  });
  return res.json({ messages });
});

router.post('/:conversationId', requireAuth, async (req: AuthenticatedRequest, res) => {
  const meId = req.userId!;
  const { conversationId } = req.params as { conversationId: string };
  const parsed = sendMessageSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { content } = parsed.data;

  const member = await prisma.membership.findFirst({ where: { conversationId, userId: meId } });
  if (!member) return res.status(403).json({ error: 'forbidden' });

  const message = await prisma.message.create({
    data: {
      conversationId,
      senderId: meId,
      content,
    },
    select: { id: true, content: true, createdAt: true, senderId: true, conversationId: true },
  });

  const io = getIO();
  io.to(conversationId).emit('message:new', message);

  return res.status(201).json({ message });
});

export default router;
