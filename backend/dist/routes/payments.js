// ============================================================
// Payment Routes — /payments/*
// ============================================================
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';
import Razorpay from 'razorpay';
import crypto from 'crypto';
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || '',
    key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});
const createOrderSchema = z.object({
    bookingId: z.string().uuid(),
});
const verifySchema = z.object({
    razorpayOrderId: z.string(),
    razorpayPaymentId: z.string(),
    razorpaySignature: z.string(),
    bookingId: z.string().uuid(),
});
export async function paymentRoutes(fastify) {
    // POST /payments/create-order
    fastify.post('/create-order', { preHandler: [authMiddleware] }, async (request, reply) => {
        const body = createOrderSchema.parse(request.body);
        const booking = await prisma.booking.findFirst({
            where: { id: body.bookingId, customerId: request.user.id, status: 'pending' },
        });
        if (!booking)
            return reply.status(404).send({ error: 'Booking not found' });
        const order = await razorpay.orders.create({
            amount: booking.amount,
            currency: 'INR',
            receipt: booking.id,
            notes: { bookingId: booking.id, customerId: request.user.id },
        });
        return reply.send({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            key: process.env.RAZORPAY_KEY_ID,
        });
    });
    // POST /payments/verify
    fastify.post('/verify', { preHandler: [authMiddleware] }, async (request, reply) => {
        const body = verifySchema.parse(request.body);
        const expectedSig = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
            .update(`${body.razorpayOrderId}|${body.razorpayPaymentId}`)
            .digest('hex');
        if (expectedSig !== body.razorpaySignature) {
            return reply.status(400).send({ error: 'Payment verification failed' });
        }
        const booking = await prisma.booking.update({
            where: { id: body.bookingId },
            data: { paymentId: body.razorpayPaymentId, status: 'confirmed' },
            include: { pickupStop: true, dropoffStop: true },
        });
        return reply.send({ booking, verified: true });
    });
    // POST /webhooks/razorpay (no auth — Razorpay calls this)
    fastify.post('/webhooks/razorpay', async (request, reply) => {
        const signature = request.headers['x-razorpay-signature'];
        const body = JSON.stringify(request.body);
        const expected = crypto
            .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || '')
            .update(body)
            .digest('hex');
        if (signature !== expected) {
            return reply.status(400).send({ error: 'Invalid webhook signature' });
        }
        const event = request.body;
        if (event.event === 'payment.captured') {
            const paymentId = event.payload.payment.entity.id;
            const bookingId = event.payload.payment.entity.notes?.bookingId;
            if (bookingId) {
                await prisma.booking.update({
                    where: { id: bookingId },
                    data: { paymentId, status: 'confirmed' },
                });
            }
        }
        return reply.send({ status: 'ok' });
    });
}
//# sourceMappingURL=payments.js.map