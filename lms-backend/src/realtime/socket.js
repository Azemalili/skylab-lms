const { Server } = require('socket.io');
const { getUser } = require('../api/v1/auth/auth.utils');
const corsOptions = require('../config/cors');

let io;

function initializeSocket(server) {
  io = new Server(server, { cors: corsOptions });
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const locationId = Number(socket.handshake.auth?.locationId);
      if (!token || !locationId) return next(new Error('Unauthorized'));
      const user = await getUser({ headers: { authorization: `Bearer ${token}` } });
      const hasBranchAccess = user?.roles?.some(
        (assignment) => Number(assignment.location_id) === locationId
      );
      if (!hasBranchAccess) return next(new Error('Unauthorized'));
      socket.locationId = locationId;
      next();
    } catch (error) {
      next(error);
    }
  });
  io.on('connection', (socket) => socket.join(`branch:${socket.locationId}`));
  return io;
}

function emitToBranch(locationId, event, payload) {
  if (io && locationId) io.to(`branch:${Number(locationId)}`).emit(event, payload);
}

module.exports = { initializeSocket, emitToBranch };
