// ============================================================
// Rider Routes — /rider/*
// ============================================================
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, requireRider } from '../middleware/auth.js';
const createProfileSchema = z.object({
    vehicleType: z.enum(['bike', 'car', 'auto']),
    vehicleNumber: z.string().min(4).max(15),
    licenseNumber: z.string().min(5).max(20),
    helmetPhotoUrl: z.string().url().optional(),
});
const createRouteSchema = z.object({
    name: z.string().max(100).optional(),
    originLat: z.number(),
    originLng: z.number(),
    destLat: z.number(),
    destLng: z.number(),
    originLabel: z.string().max(200).optional(),
    destLabel: z.string().max(200).optional(),
    departureTime: z.string().regex(/^\d{2}:\d{2}$/),
    daysActive: z.array(z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])),
    seatsAvailable: z.number().int().min(1).max(4),
    pricePerSeat: z.number().int().min(500),
    stopIds: z.array(z.string().uuid()).optional(),
});
export async function riderRoutes(fastify) {
    fastify.addHook('preHandler', authMiddleware);
    // POST /rider/profile
    fastify.post('/profile', async (request, reply) => {
        const body = createProfileSchema.parse(request.body);
        const userId = request.user.id;
        const existing = await prisma.riderProfile.findUnique({ where: { userId } });
        if (existing)
            return reply.status(409).send({ error: 'Profile already exists' });
        const profile = await prisma.riderProfile.create({ data: { userId, ...body } });
        await prisma.user.update({ where: { id: userId }, data: { role: 'both' } });
        return reply.status(201).send({ profile });
    });
    // PUT /rider/profile
    fastify.put('/profile', { preHandler: [requireRider] }, async (request, reply) => {
        const body = createProfileSchema.partial().parse(request.body);
        const profile = await prisma.riderProfile.update({ where: { userId: request.user.id }, data: body });
        return reply.send({ profile });
    });
    // GET /rider/profile
    fastify.get('/profile', { preHandler: [requireRider] }, async (request, reply) => {
        const profile = await prisma.riderProfile.findUnique({ where: { userId: request.user.id } });
        return reply.send({ profile });
    });
    // POST /rider/routes
    fastify.post('/routes', { preHandler: [requireRider] }, async (request, reply) => {
        const body = createRouteSchema.parse(request.body);
        const { stopIds, ...routeData } = body;
        const route = await prisma.route.create({ data: { riderId: request.user.id, ...routeData } });
        if (stopIds?.length) {
            await prisma.routeStop.createMany({
                data: stopIds.map((stopId, i) => ({ routeId: route.id, stopId, stopOrder: i + 1, etaOffsetMin: 0 })),
            });
        }
        const full = await prisma.route.findUnique({
            where: { id: route.id },
            include: { routeStops: { include: { stop: true }, orderBy: { stopOrder: 'asc' } } },
        });
        return reply.status(201).send({ route: full });
    });
    // GET /rider/routes
    fastify.get('/routes', { preHandler: [requireRider] }, async (request, reply) => {
        const routes = await prisma.route.findMany({
            where: { riderId: request.user.id },
            include: { routeStops: { include: { stop: true }, orderBy: { stopOrder: 'asc' } }, _count: { select: { bookings: true } } },
            orderBy: { createdAt: 'desc' },
        });
        return reply.send({ routes });
    });
    // PUT /rider/routes/:id
    fastify.put('/routes/:id', { preHandler: [requireRider] }, async (request, reply) => {
        const { id } = request.params;
        const body = createRouteSchema.partial().parse(request.body);
        const { stopIds, ...routeData } = body;
        const existing = await prisma.route.findFirst({ where: { id, riderId: request.user.id } });
        if (!existing)
            return reply.status(404).send({ error: 'Route not found' });
        const route = await prisma.route.update({
            where: { id }, data: routeData,
            include: { routeStops: { include: { stop: true }, orderBy: { stopOrder: 'asc' } } },
        });
        return reply.send({ route });
    });
    // DELETE /rider/routes/:id
    fastify.delete('/routes/:id', { preHandler: [requireRider] }, async (request, reply) => {
        const { id } = request.params;
        const existing = await prisma.route.findFirst({ where: { id, riderId: request.user.id } });
        if (!existing)
            return reply.status(404).send({ error: 'Route not found' });
        await prisma.route.update({ where: { id }, data: { isActive: false } });
        return reply.send({ success: true });
    });
    // GET /rider/bookings
    fastify.get('/bookings', { preHandler: [requireRider] }, async (request, reply) => {
        const { status, date } = request.query;
        const bookings = await prisma.booking.findMany({
            where: { route: { riderId: request.user.id }, ...(status ? { status } : {}), ...(date ? { rideDate: new Date(date) } : {}) },
            include: {
                customer: { select: { id: true, name: true, phone: true, avatarUrl: true } },
                route: { select: { id: true, name: true, departureTime: true } },
                pickupStop: true, dropoffStop: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        return reply.send({ bookings });
    });
    // PUT /rider/bookings/:id/confirm
    fastify.put('/bookings/:id/confirm', { preHandler: [requireRider] }, async (request, reply) => {
        const { id } = request.params;
        const booking = await prisma.booking.findFirst({ where: { id, route: { riderId: request.user.id }, status: 'pending' } });
        if (!booking)
            return reply.status(404).send({ error: 'Booking not found or already confirmed' });
        const updated = await prisma.booking.update({ where: { id }, data: { status: 'confirmed' } });
        return reply.send({ booking: updated });
    });
    // PUT /rider/bookings/:id/start (OTP verification)
    fastify.put('/bookings/:id/start', { preHandler: [requireRider] }, async (request, reply) => {
        const { id } = request.params;
        const { otp } = request.body;
        const booking = await prisma.booking.findFirst({ where: { id, route: { riderId: request.user.id }, status: 'confirmed' } });
        if (!booking)
            return reply.status(404).send({ error: 'Booking not found' });
        if (booking.otp && booking.otp !== otp)
            return reply.status(400).send({ error: 'Invalid OTP' });
        const updated = await prisma.booking.update({ where: { id }, data: { status: 'in_progress' } });
        return reply.send({ booking: updated });
    });
    // PUT /rider/bookings/:id/complete
    fastify.put('/bookings/:id/complete', { preHandler: [requireRider] }, async (request, reply) => {
        const { id } = request.params;
        const booking = await prisma.booking.findFirst({ where: { id, route: { riderId: request.user.id }, status: 'in_progress' } });
        if (!booking)
            return reply.status(404).send({ error: 'Booking not found' });
        const updated = await prisma.booking.update({ where: { id }, data: { status: 'completed' } });
        await prisma.riderProfile.update({ where: { userId: request.user.id }, data: { totalRides: { increment: 1 } } });
        return reply.send({ booking: updated });
    });
    // GET /rider/earnings
    fastify.get('/earnings', { preHandler: [requireRider] }, async (request, reply) => {
        const completed = await prisma.booking.findMany({
            where: { route: { riderId: request.user.id }, status: 'completed' },
            select: { amount: true, platformFee: true, rideDate: true },
        });
        const totalEarnings = completed.reduce((s, b) => s + (b.amount - b.platformFee), 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayEarnings = completed.filter(b => new Date(b.rideDate) >= today).reduce((s, b) => s + (b.amount - b.platformFee), 0);
        return reply.send({ totalEarnings, todayEarnings, totalRides: completed.length });
    });
}
//# sourceMappingURL=rider.js.map