require('dotenv').config();

const app = require('./src/app');
const http = require('http');
const { initializeSocket } = require('./src/realtime/socket');

const port = Number(process.env.PORT) || 5050;
const server = http.createServer(app);
initializeSocket(server);
server.listen(port, () => {
  console.log(`LMS API running on http://localhost:${port}`);
});

const shutdown = (signal) => {
  console.log(`${signal} received. Closing LMS API.`);
  server.close(() => process.exit(0));
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
