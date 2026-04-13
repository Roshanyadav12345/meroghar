// src/services/socket.js
import { io } from 'socket.io-client';

class SocketService {
  constructor() { this.socket = null; }

  connect(token) {
    if (this.socket?.connected) return;
    this.socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling']
    });
    this.socket.on('connect', () => console.log('Socket connected'));
    this.socket.on('disconnect', () => console.log('Socket disconnected'));
    this.socket.on('connect_error', err => console.error('Socket error:', err.message));
  }

  disconnect() { this.socket?.disconnect(); this.socket = null; }

  on(event, cb) { this.socket?.on(event, cb); }
  off(event, cb) { this.socket?.off(event, cb); }
  emit(event, data) { this.socket?.emit(event, data); }
  join(room) { this.socket?.emit('join_room', room); }
}

export const socketService = new SocketService();
