// ============================================================
// Socket.io — Real-time location tracking & booking events
// ============================================================
export function setupSocket(io, redis) {
    io.on('connection', (socket) => {
        console.log(`🔌 Socket connected: ${socket.id}`);
        // Rider sends location updates
        socket.on('rider:location-update', async (data) => {
            const { lat, lng, bearing, routeId } = data;
            const riderId = socket.data.userId;
            if (!riderId)
                return;
            // Store in Redis with 30s TTL
            await redis.setex(`loc:${riderId}`, 30, JSON.stringify({ lat, lng, bearing, routeId, timestamp: Date.now() }));
            // Broadcast to all customers tracking this route
            socket.to(`route:${routeId}`).emit('ride:location', {
                lat, lng, bearing, timestamp: Date.now(),
            });
        });
        // Customer subscribes to ride tracking
        socket.on('customer:track-ride', (data) => {
            socket.join(`route:${data.routeId}`);
            socket.join(`booking:${data.bookingId}`);
        });
        // Rider goes live on a route
        socket.on('rider:go-live', (data) => {
            socket.data.userId = data.userId;
            socket.join(`route:${data.routeId}`);
            socket.to(`route:${data.routeId}`).emit('rider:live', { routeId: data.routeId });
        });
        // Rider goes offline
        socket.on('rider:go-offline', (data) => {
            socket.leave(`route:${data.routeId}`);
            socket.to(`route:${data.routeId}`).emit('rider:offline', { routeId: data.routeId });
        });
        // Ride status changes
        socket.on('rider:ride-status', (data) => {
            io.to(`booking:${data.bookingId}`).emit('ride:status-changed', {
                bookingId: data.bookingId,
                status: data.status,
                timestamp: Date.now(),
            });
        });
        socket.on('disconnect', () => {
            console.log(`🔌 Socket disconnected: ${socket.id}`);
        });
    });
}
//# sourceMappingURL=index.js.map