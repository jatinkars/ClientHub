import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { prisma } from '../lib/prisma';
import { createFileSchema } from '@clienthub/shared';
import { env } from '../lib/env';

const router = Router();
const s3 = new S3Client({ region: env.AWS_REGION ?? 'us-east-1' });

async function assertMembership(workspaceId: string, userId: string) {
  return prisma.workspaceMember.findUnique({ where: { workspaceId_userId: { workspaceId, userId } } });
}

router.get('/', async (req, res) => {
  const workspaceId = String(req.header('x-workspace-id') ?? '');
  if (!workspaceId) return res.status(400).json({ message: 'x-workspace-id header is required' });

  const membership = await assertMembership(workspaceId, req.user!.id);
  if (!membership) return res.status(403).json({ message: 'Forbidden' });

  const files = await prisma.file.findMany({ where: { workspaceId }, orderBy: { createdAt: 'desc' } });
  res.json({ data: files });
});

router.post('/presign', async (req, res) => {
  const workspaceId = String(req.header('x-workspace-id') ?? '');
  if (!workspaceId) return res.status(400).json({ message: 'x-workspace-id header is required' });

  const membership = await assertMembership(workspaceId, req.user!.id);
  if (!membership) return res.status(403).json({ message: 'Forbidden' });

  const parsed = createFileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.flatten() });
  }

  if (!env.S3_BUCKET) {
    return res.status(400).json({ message: 'S3_BUCKET is not configured' });
  }

  const key = `${workspaceId}/${parsed.data.clientId}/${randomUUID()}-${parsed.data.filename}`;
  const command = new PutObjectCommand({
    Bucket: env.S3_BUCKET,
    Key: key,
    ContentType: parsed.data.contentType
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 60 * 10 });
  res.json({ data: { uploadUrl, key } });
});

router.post('/', async (req, res) => {
  const workspaceId = String(req.header('x-workspace-id') ?? '');
  if (!workspaceId) return res.status(400).json({ message: 'x-workspace-id header is required' });

  const membership = await assertMembership(workspaceId, req.user!.id);
  if (!membership) return res.status(403).json({ message: 'Forbidden' });

  const parsed = createFileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', issues: parsed.error.flatten() });
  }

  const file = await prisma.file.create({
    data: {
      workspaceId,
      clientId: parsed.data.clientId,
      uploadedById: req.user!.id,
      filename: parsed.data.filename,
      fileUrl: `s3://${env.S3_BUCKET ?? 'bucket'}/${randomUUID()}`,
      contentType: parsed.data.contentType,
      isClientVisible: parsed.data.isClientVisible
    }
  });

  res.status(201).json({ data: file });
});

export default router;
