import { startServer } from './server/src/server.ts';

startServer().catch((err) => {
  console.error('Failed to start CampusMarket server:', err);
  process.exit(1);
});
