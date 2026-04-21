import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { createSubscriptionSchema } from '@clienthub/shared';

const router = Router();

router.get('/', async (req, res) => {
  const workspaceId = String(req.header('x-workspace-id') ?? '');
  if (!workspaceId) return res.status(400).json({ message: 'x-workspace-id header is required' });

  const subscription = await prisma.subscription.findUnique({ where: { workspaceId } });
  res.json({ data: subscription });
});

router.post('/subscribe', async (req, res) => {
  const workspaceId = String(req.header('x-workspace-id') ?? '');
  if (!workspaceId) return res.status(400).json({ message: 'x-workspace-id header is required' });

  const parsed = createSubscriptionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.flatten() });
  }

  const subscription = await prisma.subscription.upsert({
    where: { workspaceId },
    update: {
      plan: parsed.data.plan,
      status: parsed.data.status
    },
    create: {
      workspaceId,
      plan: parsed.data.plan,
      status: parsed.data.status
    }
  });

  await prisma.workspace.update({
    where: { id: workspaceId },
    data: { plan: parsed.data.plan }
  });

  res.json({ data: subscription });
});

export default router;
