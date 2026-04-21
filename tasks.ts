import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { createTaskSchema } from '@clienthub/shared';

const router = Router();

async function assertMembership(workspaceId: string, userId: string) {
  return prisma.workspaceMember.findUnique({ where: { workspaceId_userId: { workspaceId, userId } } });
}

router.get('/', async (req, res) => {
  const workspaceId = String(req.header('x-workspace-id') ?? '');
  if (!workspaceId) return res.status(400).json({ message: 'x-workspace-id header is required' });

  const membership = await assertMembership(workspaceId, req.user!.id);
  if (!membership) return res.status(403).json({ message: 'Forbidden' });

  const tasks = await prisma.task.findMany({
    where: { workspaceId },
    include: { client: true, assignedTo: true },
    orderBy: { createdAt: 'desc' }
  });

  res.json({ data: tasks });
});

router.post('/', async (req, res) => {
  const workspaceId = String(req.header('x-workspace-id') ?? '');
  if (!workspaceId) return res.status(400).json({ message: 'x-workspace-id header is required' });

  const membership = await assertMembership(workspaceId, req.user!.id);
  if (!membership || membership.role === 'client') return res.status(403).json({ message: 'Forbidden' });

  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.flatten() });
  }

  const client = await prisma.client.findFirst({ where: { id: parsed.data.clientId, workspaceId } });
  if (!client) return res.status(404).json({ message: 'Client not found' });

  const task = await prisma.task.create({
    data: {
      workspaceId,
      clientId: parsed.data.clientId,
      title: parsed.data.title,
      description: parsed.data.description || null,
      assignedToId: parsed.data.assignedToId ?? null,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
      status: parsed.data.status
    }
  });

  res.status(201).json({ data: task });
});

export default router;
