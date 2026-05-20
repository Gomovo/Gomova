// ============================================================
// Firebase Auth Middleware — verifies Bearer token on every request
// ============================================================

import { FastifyRequest, FastifyReply } from 'fastify';
import { firebaseAuth } from '../lib/firebase.js';
import { prisma } from '../lib/prisma.js';

export interface AuthUser {
  id: string;
  firebaseUid: string;
  phone: string;
  name: string;
  role: string;
}

// Augment Fastify request with user
declare module 'fastify' {
  interface FastifyRequest {
    user?: AuthUser;
  }
}

export async function authMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const authHeader = request.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return reply.status(401).send({ error: 'Missing or invalid authorization header' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = await firebaseAuth.verifyIdToken(token);

    // Find or attach user from our database
    const user = await prisma.user.findUnique({
      where: { firebaseUid: decoded.uid },
      select: { id: true, firebaseUid: true, phone: true, name: true, role: true },
    });

    if (!user) {
      return reply.status(401).send({ error: 'User not found. Please complete registration.' });
    }

    request.user = user;
  } catch (err) {
    request.log.error(err, 'Auth middleware failed');
    return reply.status(401).send({ error: 'Invalid or expired token' });
  }
}

/**
 * Middleware to check if user has rider role
 */
export async function requireRider(
  request: FastifyRequest,
  reply: FastifyReply
) {
  if (!request.user) {
    return reply.status(401).send({ error: 'Not authenticated' });
  }
  if (request.user.role !== 'rider' && request.user.role !== 'both') {
    return reply.status(403).send({ error: 'Rider access required' });
  }
}
