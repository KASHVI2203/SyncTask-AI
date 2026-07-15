const { Server } = require('socket.io');
const { verifyAccessToken } = require('../services/token.service');
const { corsOrigin } = require('../config/env');
const registerTaskHandlers = require('./task.socket');

function initSockets(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: corsOrigin },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Missing access token'));
    try {
      const payload = verifyAccessToken(token);
      socket.user = { id: payload.sub, role: payload.role, workspaceId: payload.workspaceId };
      next();
    } catch {
      next(new Error('Invalid or expired access token'));
    }
  });

  io.on('connection', (socket) => {
    const room = `workspace:${socket.user.workspaceId}`;
    socket.join(room);

    registerTaskHandlers(io, socket, room);

    socket.on('disconnect', () => {
      socket.leave(room);
    });
  });

  return io;
}

module.exports = initSockets;
