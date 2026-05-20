// ============================================================
// Stop Routes — /stops/*
// ============================================================

import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma.js';

export async function stopRoutes(fastify: FastifyInstance) {
  // GET /stops — List all stops (public, no auth needed)
  fastify.get('/', async (request, reply) => {
    const { type, city, search } = request.query as {
      type?: string;
      city?: string;
      search?: string;
    };

    const stops = await prisma.stop.findMany({
      where: {
        isActive: true,
        ...(type ? { type } : {}),
        ...(city ? { city } : {}),
        ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
      },
      orderBy: { name: 'asc' },
    });

    return reply.send({ stops });
  });

  // GET /stops/:id
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const stop = await prisma.stop.findUnique({ where: { id } });
    if (!stop) return reply.status(404).send({ error: 'Stop not found' });
    return reply.send({ stop });
  });
}
