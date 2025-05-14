const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');

let io;

// Initialize Socket.IO with the HTTP server
const initializeSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Authentication middleware for Socket.IO
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      console.log('Socket authentication failed: Token not provided');
      return next(new Error('Authentication error: Token not provided'));
    }

    try {
      // Use the same secret key as in authMiddleware.js
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'admin_secret_key_for_testing');

      // Handle special case for admin tokens
      if (decoded.id === 'admin-id' || decoded.id === 'admin-id-123456') {
        socket.user = {
          id: decoded.id,
          role: 'admin'
        };
        console.log('Socket: Admin user authenticated via special case');
      } else {
        socket.user = decoded;
      }

      console.log(`Socket authenticated: ${socket.id}, User ID: ${socket.user.id}, Role: ${socket.user.role || 'unknown'}`);
      next();
    } catch (error) {
      console.error('Socket authentication error:', error.message);
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}, Role: ${socket.user.role}`);

    // Join room based on user role
    socket.join(socket.user.role);

    // Join personal room based on user ID
    socket.join(`user:${socket.user.id}`);

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });

  console.log('Socket.IO initialized');
  return io;
};

// Get the Socket.IO instance
const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
};

// Send notification to specific user roles
const emitToRoles = (roles, event, data) => {
  if (!io) {
    console.error('Socket.IO not initialized');
    return;
  }

  roles.forEach(role => {
    io.to(role).emit(event, data);
  });
};

// Send notification to a specific user
const emitToUser = (userId, event, data) => {
  if (!io) {
    console.error('Socket.IO not initialized');
    return;
  }

  io.to(`user:${userId}`).emit(event, data);
};

// Send notification to all connected clients
const emitToAll = (event, data) => {
  if (!io) {
    console.error('Socket.IO not initialized');
    return;
  }

  io.emit(event, data);
};

module.exports = {
  initializeSocket,
  getIO,
  emitToRoles,
  emitToUser,
  emitToAll,
};
