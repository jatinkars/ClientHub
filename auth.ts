import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { getAuthUserFromRequest } from '../lib/auth';

export async function attachUser(req: Request, res: Response, next: NextFunction) {
  try {
    const authUser = await getAuthUserFromRequest(req.headers.authorization);
    const user = await prisma.user.upsert({
      where: { cognitoSub: authUser.sub },
      update: {
        email: authUser.email,
        name: authUser.name
      },
      create: {
        cognitoSub: authUser.sub,
        email: authUser.email,
        name: authUser.name
      }
    });

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Unauthorized', detail: error instanceof Error ? error.message : 'Unknown error' });
  }
}

export function requireUser(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  next();
}
