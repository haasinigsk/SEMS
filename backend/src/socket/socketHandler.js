/**
 * SEMS — Socket.io Handler
 * 
 * Manages real-time WebSocket connections for:
 * - Instant SOS alerts to admin dashboard
 * - Live emergency status updates
 * - Responder assignment notifications
 * 
 * Clients join rooms based on their role:
 * - Admins    → 'admins' room
 * - Responder → 'responder-{userId}' room
 * - User      → 'user-{userId}' room
 */

const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io;

/**
 * Initialize Socket.io on the HTTP server
 */
const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*', // Restrict in production
      methods: ['GET', 'POST'],
    },
  });

  // --------------- Authentication Middleware ---------------
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      return next(new Error('Invalid token'));
    }
  });

  // --------------- Connection Handler ---------------
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.userId} (${socket.userRole})`);

    // Join role-based rooms automatically
    if (socket.userRole === 'admin') {
      socket.join('admins');
      console.log(`   → Joined 'admins' room`);
    }

    if (socket.userRole === 'responder') {
      socket.join(`responder-${socket.userId}`);
      console.log(`   → Joined 'responder-${socket.userId}' room`);
    }

    if (socket.userRole === 'user') {
      socket.join(`user-${socket.userId}`);
      console.log(`   → Joined 'user-${socket.userId}' room`);
    }

    // --------------- Custom Events ---------------

    // Responder shares live location
    socket.on('location-update', (data) => {
      io.to('admins').emit('responder-location', {
        responderId: socket.userId,
        location: data.location,
      });
    });

    // Generic message relay (for chat or notes)
    socket.on('send-message', (data) => {
      if (data.to) {
        io.to(data.to).emit('receive-message', {
          from: socket.userId,
          message: data.message,
          timestamp: new Date(),
        });
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.userId}`);
    });
  });

  console.log('✅ Socket.io initialized');
  return io;
};

/**
 * Get the Socket.io instance (used in controllers)
 */
const getIO = () => {
  if (!io) {
    throw new Error('Socket.io has not been initialized');
  }
  return io;
};

module.exports = { initSocket, getIO };
