import { io, Socket } from 'socket.io-client';
import { cookieUtils } from './cookies';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:3015';

let socket: Socket | null = null;
let pingInterval: NodeJS.Timeout | null = null;

/**
 * Initialize Socket.io connection
 */
export function initializeSocket(): Socket {
  if (socket?.connected) {
    return socket;
  }

  const token = cookieUtils.getToken();

  if (!token) {
    console.warn('No token available for socket connection');
  }

  socket = io(SOCKET_URL, {
    auth: {
      token,
    },
    extraHeaders: token ? {
      Authorization: `Bearer ${token}`,
    } : {},
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: Infinity,
    reconnectionDelayMax: 5000,
    timeout: 20000,
    forceNew: false,
    withCredentials: true,
  });

  socket.on('connect', () => {
    console.log('✅ Socket connected:', socket?.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('❌ Socket disconnected:', reason);
    if (reason === 'io server disconnect') {
      // Server disconnected the socket, reconnect manually
      socket?.connect();
    }
  });

  socket.on('connect_error', (error) => {
    console.error('❌ Socket connection error:', error.message);
    if (error.message.includes('Authentication')) {
      console.error('Authentication failed. Please check your token.');
    }
  });

  socket.on('reconnect', (attemptNumber) => {
    console.log('🔄 Socket reconnected after', attemptNumber, 'attempts');
  });

  socket.on('reconnect_attempt', (attemptNumber) => {
    console.log('🔄 Reconnection attempt', attemptNumber);
  });

  socket.on('reconnect_error', (error) => {
    console.error('❌ Reconnection error:', error);
  });

  socket.on('reconnect_failed', () => {
    console.error('❌ Socket reconnection failed');
  });

  // Handle ping/pong for connection health
  socket.on('pong', () => {
    // Connection is alive
  });

  // Send ping periodically to keep connection alive
  if (pingInterval) {
    clearInterval(pingInterval);
  }
  pingInterval = setInterval(() => {
    if (socket?.connected) {
      socket.emit('ping');
    }
  }, 30000); // Every 30 seconds

  return socket;
}

/**
 * Get Socket.io instance
 */
export function getSocket(): Socket | null {
  if (!socket) {
    return initializeSocket();
  }
  
  // If socket exists but is disconnected, try to reconnect
  if (!socket.connected) {
    console.log('Socket exists but disconnected, reconnecting...');
    socket.connect();
  }
  
  return socket;
}

/**
 * Disconnect Socket.io
 */
export function disconnectSocket() {
  if (pingInterval) {
    clearInterval(pingInterval);
    pingInterval = null;
  }
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

/**
 * Reconnect Socket.io with new token
 */
export function reconnectSocket() {
  disconnectSocket();
  // Small delay to ensure cleanup
  setTimeout(() => {
    initializeSocket();
  }, 100);
}

