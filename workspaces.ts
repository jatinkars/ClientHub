import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { prisma } from '../lib/prisma';
import { createWorkspaceSchema, inviteSchema } from '@clienthub/shared';
import { slugify } from '../utils';

const router = Router();

router.get('/', async (req, res) => {
  const user = req.user!;
  const memberships = await prisma.workspaceMember.findMany({
    where: { userId: user.id },
    include: { workspace: true }
  });

  res.json({ data: memberships.map((m) => ({ ...m.workspace, role: m.role })) });
});

router.post('/', async (req, res) => {
  const parsed = createWorkspaceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.flatten() });
  }

  const user = req.user!;
  const slug = parsed.data.slug ?? slugify(parsed.data.name);
  const workspace = await prisma.workspace.create({
    data: {
      name: parsed.data.name,
      slug,
      members: {
        create: {
          userId: user.id,
          role: 'owner'
        }
      },
      subscription: {
        create: {
          plan: 'free',
          status: 'trialing'
        }
      }
    },
    include: { subscription: true }
  });

  res.status(201).json({ data: workspace });
});

router.post('/:id/invite', async (req, res) => {
  const parsed = inviteSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.flatten() });
  }

  const { id } = req.params;
  const user = req.user!;
  const membership = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId: id, userId: user.id } }
  });

  if (!membership || membership.role === 'client') {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const invitation = await prisma.invitation.create({
    data: {
      workspaceId: id,
      email: parsed.data.email,
      role: parsed.data.role,
      token: randomUUID(),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
    }
  });

  res.status(201).json({ data: invitation });
});

export default router;
