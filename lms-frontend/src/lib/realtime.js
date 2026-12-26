import { io } from 'socket.io-client';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5050/api/v1';
const socketUrl = import.meta.env.VITE_SOCKET_URL || apiUrl.replace(/\/api\/v1\/?$/, '');

export const connectToBranch = ({ token, locationId }) => io(socketUrl, {
  auth: { token, locationId },
  transports: ['websocket', 'polling'],
});
