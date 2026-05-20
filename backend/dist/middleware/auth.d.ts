import { FastifyRequest, FastifyReply } from 'fastify';
export interface AuthUser {
    id: string;
    firebaseUid: string;
    phone: string;
    name: string;
    role: string;
}
declare module 'fastify' {
    interface FastifyRequest {
        user?: AuthUser;
    }
}
export declare function authMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<undefined>;
/**
 * Middleware to check if user has rider role
 */
export declare function requireRider(request: FastifyRequest, reply: FastifyReply): Promise<undefined>;
