// ============================================================
// Gomovo API — Main Server Entry Point
// ============================================================
import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { Server } from 'socket.io';
import { createServer } from 'http';
import { authRoutes } from './routes/auth.js';
import { riderRoutes } from './routes/rider.js';
import { customerRoutes } from './routes/customer.js';
import { stopRoutes } from './routes/stops.js';
import { paymentRoutes } from './routes/payments.js';
import { setupSocket } from './socket/index.js';
import { prisma } from './lib/prisma.js';
import { redis } from './lib/redis.js';
const PORT = parseInt(process.env.PORT || '4000', 10);
const CORS_ORIGINS = (process.env.CORS_ORIGIN || 'http://localhost:3000').split(',');
async function bootstrap() {
    const fastify = Fastify({
        logger: {
            level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
            transport: process.env.NODE_ENV !== 'production'
                ? { target: 'pino-pretty', options: { colorize: true } }
                : undefined,
        },
    });
    // ---- Plugins ----
    await fastify.register(cors, {
        origin: CORS_ORIGINS,
        credentials: true,
    });
    await fastify.register(helmet, {
        contentSecurityPolicy: false, // API only, no HTML
    });
    await fastify.register(rateLimit, {
        max: 100,
        timeWindow: '1 minute',
    });
    // ---- Decorate with shared instances ----
    fastify.decorate('prisma', prisma);
    fastify.decorate('redis', redis);
    // ---- Routes ----
    await fastify.register(authRoutes, { prefix: '/auth' });
    await fastify.register(riderRoutes, { prefix: '/rider' });
    await fastify.register(customerRoutes, { prefix: '/customer' });
    await fastify.register(stopRoutes, { prefix: '/stops' });
    await fastify.register(paymentRoutes, { prefix: '/payments' });
    // ---- Health check ----
    fastify.get('/health', async () => ({
        status: 'ok',
        timestamp: new Date().toISOString(),
        service: 'gomovo-api',
    }));
    // ---- Start HTTP + Socket.io ----
    const httpServer = createServer(fastify.server);
    const io = new Server(httpServer, {
        cors: {
            origin: CORS_ORIGINS,
            credentials: true,
        },
    });
    setupSocket(io, redis);
    await fastify.ready();
    httpServer.listen(PORT, '0.0.0.0', () => {
        fastify.log.info(`🚀 Gomovo API running on http://localhost:${PORT}`);
        fastify.log.info(`🔌 Socket.io attached`);
    });
    // ---- Graceful shutdown ----
    const shutdown = async () => {
        fastify.log.info('Shutting down...');
        await prisma.$disconnect();
        await redis.quit();
        io.close();
        httpServer.close();
        process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}
bootstrap().catch((err) => {
    console.error('Fatal error starting server:', err);
    process.exit(1);
});
//# sourceMappingURL=server.js.map