import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { verifyToken } from '../utils/jwt';
import logger from '../utils/logger';

let io: SocketIOServer | null = null;
let isInitialized = false;

/**
 * Initialize Socket.io server
 */
export function initializeSocket(server: HTTPServer) {
  if (isInitialized && io) {
    logger.warn('Socket.io already initialized');
    return io;
  }

  // CORS configuration for Socket.io - allow multiple origins
  const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:3001',
    process.env.SUPER_ADMIN_FRONTEND_URL || 'http://localhost:3016',
  ];
  
  const frontendUrls = process.env.FRONTEND_URLS;
  if (frontendUrls) {
    allowedOrigins.push(...frontendUrls.split(',').map(url => url.trim()));
  }

  io = new SocketIOServer(server, {
    cors: {
      origin: (origin, callback) => {
        if (!origin) {
          return callback(null, true);
        }
        if (allowedOrigins.includes(origin)) {
          callback(null, true);
        } else if (process.env.NODE_ENV !== 'production' && origin.startsWith('http://localhost:')) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  // Authentication middleware for Socket.io
  io.use(async (socket: Socket, next: (err?: Error) => void) => {
    try {
      // Try to get token from multiple sources
      const authToken = socket.handshake.auth?.token;
      const headerAuth = socket.handshake.headers?.authorization;
      const headerToken = headerAuth?.replace('Bearer ', '').replace('bearer ', '');
      
      const token = authToken || headerToken;
      
      if (!token) {
        logger.warn('Socket authentication failed: No token provided', {
          hasAuthToken: !!authToken,
          hasHeaderAuth: !!headerAuth,
          headers: Object.keys(socket.handshake.headers || {}),
        });
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = verifyToken(token) as any;
      
      if (!decoded) {
        logger.warn('Socket authentication failed: Invalid token');
        return next(new Error('Authentication error: Invalid token'));
      }

      // Attach user info to socket
      (socket as any).userId = decoded.userId;
      (socket as any).companyId = decoded.companyId;
      (socket as any).isSuperAdmin = decoded.isSuperAdmin;
      
      logger.debug(`Socket authenticated: User ${decoded.userId} from Company ${decoded.companyId}`);
      next();
    } catch (error: any) {
      logger.error('Socket authentication error:', error.message || error);
      next(new Error(`Authentication error: ${error.message || 'Unknown error'}`));
    }
  });

  io.on('connection', (socket: Socket) => {
    const userId = (socket as any).userId;
    const companyId = (socket as any).companyId;
    
    logger.info(`✅ Socket connected: User ${userId} from Company ${companyId} (Socket ID: ${socket.id})`);

    // Join company room for company-specific updates
    if (companyId) {
      socket.join(`company:${companyId}`);
      logger.info(`📥 User ${userId} joined company room: company:${companyId}`);
    }

    // Join user-specific room
    if (userId) {
      socket.join(`user:${userId}`);
      logger.info(`📥 User ${userId} joined user room: user:${userId}`);
    }

    // Join global room for super admins
    if ((socket as any).isSuperAdmin) {
      socket.join('super_admin');
      logger.info(`📥 Super admin ${userId} joined super_admin room`);
    }

    // Log room membership for debugging
    socket.on('disconnect', () => {
      logger.info(`❌ Socket disconnected: User ${userId} (Socket ID: ${socket.id})`);
    });

    // Handle ping/pong for connection health
    socket.on('ping', () => {
      socket.emit('pong');
    });

    // Log when socket joins/leaves rooms (for debugging)
    socket.on('join', (room: string) => {
      logger.debug(`User ${userId} joined room: ${room}`);
    });
  });

  isInitialized = true;
  logger.info('Socket.io server initialized successfully');
  return io;
}

/**
 * Check if Socket.io is initialized and ready
 */
export function isSocketReady(): boolean {
  return isInitialized && io !== null;
}

/**
 * Get Socket.io instance
 */
export function getIO(): SocketIOServer {
  if (!io) {
    throw new Error('Socket.io not initialized. Call initializeSocket first.');
  }
  return io;
}

/**
 * Emit event to a specific company
 */
export function emitToCompany(companyId: string, event: string, data: any) {
  if (!isSocketReady()) {
    logger.warn(`Socket.io not ready, cannot emit ${event} to company: ${companyId}`);
    return;
  }
  try {
    const room = `company:${companyId}`;
    const clientsInRoom = io!.sockets.adapter.rooms.get(room);
    const clientCount = clientsInRoom ? clientsInRoom.size : 0;
    
    io!.to(room).emit(event, data);
    logger.info(`Emitted ${event} to company room: ${room} (${clientCount} clients)`);
  } catch (error: any) {
    logger.error(`Error emitting ${event} to company ${companyId}:`, error.message || error);
  }
}

/**
 * Emit event to a specific user
 */
export function emitToUser(userId: string, event: string, data: any) {
  if (!isSocketReady()) {
    logger.warn(`Socket.io not ready, cannot emit ${event} to user: ${userId}`);
    return;
  }
  try {
    const room = `user:${userId}`;
    const clientsInRoom = io!.sockets.adapter.rooms.get(room);
    const clientCount = clientsInRoom ? clientsInRoom.size : 0;
    
    io!.to(room).emit(event, data);
    logger.info(`Emitted ${event} to user room: ${room} (${clientCount} clients)`);
  } catch (error: any) {
    logger.error(`Error emitting ${event} to user ${userId}:`, error.message || error);
  }
}

/**
 * Emit event to all super admins
 */
export function emitToSuperAdmins(event: string, data: any) {
  if (!isSocketReady()) {
    logger.warn(`Socket.io not ready, cannot emit ${event} to super admins`);
    return;
  }
  try {
    const clientsInRoom = io!.sockets.adapter.rooms.get('super_admin');
    const clientCount = clientsInRoom ? clientsInRoom.size : 0;
    
    io!.to('super_admin').emit(event, data);
    logger.info(`Emitted ${event} to super_admin room (${clientCount} clients)`);
  } catch (error: any) {
    logger.error(`Error emitting ${event} to super admins:`, error.message || error);
  }
}

/**
 * Emit event to all connected clients
 */
export function emitToAll(event: string, data: any) {
  if (!isSocketReady()) {
    logger.warn(`Socket.io not ready, cannot emit ${event} to all`);
    return;
  }
  try {
    const clientCount = io!.sockets.sockets.size;
    io!.emit(event, data);
    logger.info(`Emitted ${event} to all clients (${clientCount} total)`);
  } catch (error: any) {
    logger.error(`Error emitting ${event} to all clients:`, error.message || error);
  }
}

