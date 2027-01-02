import './instrument.js'; // MUST be first — initialises Sentry before anything else loads

import { config } from './config.js';
import { openDatabaseConnections } from './open-database-connections.js';
import { buildServer } from './server.js';

const app = await buildServer();

// Before the port opens: a container takes traffic once its health check answers.
const closeDatabaseConnections = await openDatabaseConnections((error) => {
  app.log.warn({ err: error }, 'Database not reachable at start; requests will open connections');
});

await app.listen({ port: config.port, host: config.host });

async function shutdown(signal: string): Promise<void> {
  app.log.info(`Received ${signal}, shutting down…`);
  await app.close();
  // The kept connections never close on their own: without this the process stays alive after
  // the server has closed, until Docker kills it 10 s later.
  await closeDatabaseConnections();
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});
process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});
