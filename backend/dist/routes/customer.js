// ============================================================
// Customer Routes — /customer/*
// ============================================================
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';
import { PLATFORM_FEE_PERCENT, DEFAULT_SEARCH_RADIUS_M } from '../types.js';
const searchSchema = z.object({
    pickup: z.object({ lat: z.number(), lng: z.number() }),
    dropoff: z.object({ lat: z.number(), lng: z.number() }),
    time: z.string().regex(/^\d{2}:\d{2}$/),
    date: z.string(),
    radiusM: z.number().int().min(100).max(2000).optional(),
});
const bookingSchema = z.object({
    routeId: z.string().uuid(),
    pickupStopId: z.string().uuid(),
    dropoffStopId: z.string().uuid(),
    rideDate: z.string(),
});
export async function customerRoutes(fastify) {
    fastify.addHook('preHandler', authMiddleware);
    // POST /customer/search — Search routes near pickup/dropoff
    fastify.post('/search', async (request, reply) => {
        const body = searchSchema.parse(request.body);
        const radius = body.radiusM || DEFAULT_SEARCH_RADIUS_M;
        // Find stops near pickup
        const nearbyPickupStops = await prisma.stop.findMany({
            where: { isActive: true, city: 'bangalore' },
        });
        // Filter by distance (Haversine approximation for MVP — PostGIS raw query in production)
        const pickupStops = nearbyPickupStops.filter((s) => {
            const d = haversineDistance(body.pickup.lat, body.pickup.lng, s.lat, s.lng);
            return d <= radius;
        });
        const dropoffStops = nearbyPickupStops.filter((s) => {
            const d = haversineDistance(body.dropoff.lat, body.dropoff.lng, s.lat, s.lng);
            return d <= radius;
        });
        if (!pickupStops.length || !dropoffStops.length) {
            return reply.send({ routes: [], message: 'No designated stops found near your locations' });
        }
        const pickupIds = pickupStops.map((s) => s.id);
        const dropoffIds = dropoffStops.map((s) => s.id);
        // Parse time window (±30 min)
        const [hours, mins] = body.time.split(':').map(Number);
        const timeMin = `${String(Math.max(0, hours - (mins < 30 ? 1 : 0))).padStart(2, '0')}:${mins < 30 ? String(mins + 30).padStart(2, '0') : '00'}`;
        const timeMax = `${String(Math.min(23, hours + (mins >= 30 ? 1 : 0))).padStart(2, '0')}:${mins >= 30 ? String(mins - 30).padStart(2, '0') : '30'}`;
        // Find routes that have both pickup and dropoff stops
        const routes = await prisma.route.findMany({
            where: {
                isActive: true,
                seatsAvailable: { gt: 0 },
                routeStops: {
                    some: { stopId: { in: pickupIds } },
                },
            },
            include: {
                rider: {
                    select: { id: true, name: true, avatarUrl: true },
                    include: { riderProfile: { select: { rating: true, totalRides: true, vehicleType: true, vehicleNumber: true } } },
                },
                routeStops: { include: { stop: true }, orderBy: { stopOrder: 'asc' } },
            },
        });
        // Filter routes that also have a dropoff stop AFTER the pickup stop
        const results = routes
            .map((route) => {
            const pickupRS = route.routeStops.find((rs) => pickupIds.includes(rs.stopId));
            const dropoffRS = route.routeStops.find((rs) => dropoffIds.includes(rs.stopId) && rs.stopOrder > (pickupRS?.stopOrder || 0));
            if (!pickupRS || !dropoffRS)
                return null;
            const profile = route.rider.riderProfile;
            return {
                id: route.id,
                rider: {
                    name: route.rider.name,
                    rating: profile ? Number(profile.rating) : 5.0,
                    totalRides: profile?.totalRides || 0,
                    vehicle: `${profile?.vehicleType || 'bike'} · ${profile?.vehicleNumber || ''}`,
                    avatarUrl: route.rider.avatarUrl,
                },
                originLabel: route.originLabel,
                destLabel: route.destLabel,
                departureTime: route.departureTime,
                pickupStop: { id: pickupRS.stop.id, name: pickupRS.stop.name, eta: addMinutes(route.departureTime, pickupRS.etaOffsetMin) },
                dropoffStop: { id: dropoffRS.stop.id, name: dropoffRS.stop.name, eta: addMinutes(route.departureTime, dropoffRS.etaOffsetMin) },
                price: route.pricePerSeat,
                seatsLeft: route.seatsAvailable,
            };
        })
            .filter(Boolean);
        return reply.send({ routes: results });
    });
    // GET /customer/stops/nearby
    fastify.get('/stops/nearby', async (request, reply) => {
        const { lat, lng, radius } = request.query;
        const r = parseInt(radius || '1000', 10);
        const stops = await prisma.stop.findMany({ where: { isActive: true, city: 'bangalore' } });
        const nearby = stops
            .map((s) => ({ ...s, distance: haversineDistance(parseFloat(lat), parseFloat(lng), s.lat, s.lng) }))
            .filter((s) => s.distance <= r)
            .sort((a, b) => a.distance - b.distance)
            .slice(0, 20);
        return reply.send({ stops: nearby });
    });
    // POST /customer/bookings
    fastify.post('/bookings', async (request, reply) => {
        const body = bookingSchema.parse(request.body);
        const route = await prisma.route.findUnique({ where: { id: body.routeId } });
        if (!route || !route.isActive || route.seatsAvailable <= 0) {
            return reply.status(400).send({ error: 'Route unavailable' });
        }
        const amount = route.pricePerSeat;
        const platformFee = Math.round(amount * PLATFORM_FEE_PERCENT);
        const otp = String(Math.floor(1000 + Math.random() * 9000)); // 4-digit OTP
        const booking = await prisma.booking.create({
            data: {
                customerId: request.user.id,
                routeId: body.routeId,
                pickupStopId: body.pickupStopId,
                dropoffStopId: body.dropoffStopId,
                rideDate: new Date(body.rideDate),
                amount,
                platformFee,
                otp,
            },
            include: { pickupStop: true, dropoffStop: true, route: true },
        });
        // Decrement seats
        await prisma.route.update({ where: { id: body.routeId }, data: { seatsAvailable: { decrement: 1 } } });
        return reply.status(201).send({ booking, otp });
    });
    // GET /customer/bookings
    fastify.get('/bookings', async (request, reply) => {
        const bookings = await prisma.booking.findMany({
            where: { customerId: request.user.id },
            include: {
                route: { include: { rider: { select: { name: true, avatarUrl: true }, include: { riderProfile: { select: { rating: true, vehicleType: true, vehicleNumber: true } } } } } },
                pickupStop: true, dropoffStop: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        return reply.send({ bookings });
    });
    // DELETE /customer/bookings/:id
    fastify.delete('/bookings/:id', async (request, reply) => {
        const { id } = request.params;
        const booking = await prisma.booking.findFirst({ where: { id, customerId: request.user.id, status: { in: ['pending', 'confirmed'] } } });
        if (!booking)
            return reply.status(404).send({ error: 'Booking not found or cannot be cancelled' });
        await prisma.booking.update({ where: { id }, data: { status: 'cancelled' } });
        await prisma.route.update({ where: { id: booking.routeId }, data: { seatsAvailable: { increment: 1 } } });
        return reply.send({ success: true });
    });
}
// ---- Helpers ----
function haversineDistance(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function addMinutes(time, minutes) {
    const [h, m] = time.split(':').map(Number);
    const total = h * 60 + m + minutes;
    return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
//# sourceMappingURL=customer.js.map