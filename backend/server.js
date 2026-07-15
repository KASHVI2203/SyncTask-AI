const http = require('http');
const app = require('./src/app');
const connectDB = require('./src/config/db');
const initSockets = require('./src/sockets');
const { port } = require('./src/config/env');

async function main() {
  await connectDB();

  const httpServer = http.createServer(app);
  initSockets(httpServer);

  httpServer.listen(port, () => {
    console.log(`SyncTask AI backend listening on port ${port}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
