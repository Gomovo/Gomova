import { Server } from 'socket.io';
import Redis from 'ioredis';
export declare function setupSocket(io: Server, redis: Redis): void;
