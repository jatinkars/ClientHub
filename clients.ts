import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { createClientSchema } from '@clienthub/shared';

const router = Router();

async function assertMembership(workspaceId: string, userId: string) {
  const membership = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId } }
  });
  return membership;
}

router.get('/', async (req, res) => {
  const workspaceId = String(req.header('x-workspace-id') ?? '');
  if (!workspaceId) return res.status(400).json({ message: 'x-workspace-id header is required' });

  const membership = await assertMembership(workspaceId, req.user!.id);
  if (!membership) return res.status(403).json({ message: 'Forbidden' });

  const clients = await prisma.client.findMany({ where: { workspaceId }, orderBy: { createdAt: 'desc' } });
  res.json({ data: clients });
});

router.post('/', async (req, res) => {
  const workspaceId = String(req.header('x-workspace-id') ?? '');
  if (!workspaceId) return res.status(400).json({ message: 'x-workspace-id header is required' });

  const membership = await assertMembership(workspaceId, req.user!.id);
  if (!membership || membership.role === 'client') return res.status(403).json({ message: 'Forbidden' });

  const parsed = createClientSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.flatten() });
  }

  const client = await prisma.client.create({
    data: {
      workspaceId,
      name: parsed.data.name,
      email: parsed.data.email || null,
      company: parsed.data.company || null,
      status: parsed.data.status
    }
  });

  res.status(201).json({ data: client });
});

export default router;
