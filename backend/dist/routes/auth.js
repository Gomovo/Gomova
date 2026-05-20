// ============================================================
// Auth Routes — /auth/*
// ============================================================
import { z } from 'zod';
import { firebaseAuth } from '../lib/firebase.js';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';
const verifyTokenSchema = z.object({
    idToken: z.string().min(1),
    name: z.string().min(1).max(100).optional(),
});
const updateProfileSchema = z.object({
    name: z.string().min(1).max(100).optional(),
    email: z.string().email().optional(),
    avatarUrl: z.string().url().optional(),
});
const toggleRoleSchema = z.object({
    role: z.enum(['customer', 'rider', 'both']),
});
export async function authRoutes(fastify) {
    /**
     * POST /auth/verify-token
     * Verify Firebase ID token and create/return user
     */
    fastify.post('/verify-token', async (request, reply) => {
        const body = verifyTokenSchema.parse(request.body);
        try {
            const decoded = await firebaseAuth.verifyIdToken(body.idToken);
            // Upsert user
            const user = await prisma.user.upsert({
                where: { firebaseUid: decoded.uid },
                update: {
                    ...(body.name ? { name: body.name } : {}),
                },
                create: {
                    firebaseUid: decoded.uid,
                    phone: decoded.phone_number || '',
                    name: body.name || decoded.name || 'User',
                    email: decoded.email,
                    role: 'customer',
                },
                include: {
                    riderProfile: true,
                },
            });
            return reply.status(200).send({
                user,
                isNewUser: !user.updatedAt || user.createdAt.getTime() === user.updatedAt.getTime(),
            });
        }
        catch (err) {
            request.log.error(err, 'Token verification failed');
            return reply.status(401).send({ error: 'Invalid token' });
        }
    });
    /**
     * PUT /auth/profile
     * Update user profile (authenticated)
     */
    fastify.put('/profile', { preHandler: [authMiddleware] }, async (request, reply) => {
        const body = updateProfileSchema.parse(request.body);
        const user = await prisma.user.update({
            where: { id: request.user.id },
            data: body,
            include: { riderProfile: true },
        });
        return reply.send({ user });
    });
    /**
     * POST /auth/role
     * Toggle user role
     */
    fastify.post('/role', { preHandler: [authMiddleware] }, async (request, reply) => {
        const body = toggleRoleSchema.parse(request.body);
        // If switching to rider, check if rider profile exists
        if (body.role === 'rider' || body.role === 'both') {
            const profile = await prisma.riderProfile.findUnique({
                where: { userId: request.user.id },
            });
            if (!profile) {
                return reply.status(400).send({
                    error: 'Please complete rider onboarding first',
                    needsOnboarding: true,
                });
            }
        }
        const user = await prisma.user.update({
            where: { id: request.user.id },
            data: { role: body.role },
            include: { riderProfile: true },
        });
        return reply.send({ user });
    });
}
//# sourceMappingURL=auth.js.map