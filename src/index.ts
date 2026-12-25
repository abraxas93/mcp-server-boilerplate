#!/usr/bin/env node
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { SERVER_NAME, SERVER_VERSION } from './config/index.js';
import createContainer from './container/index.js';
import { createServer } from './server.js';

const container = createContainer();
const { logger } = container;

// serveStdio serves both the 2026-07-28 revision and clients that still open with `initialize`.
const handle = serveStdio(() => createServer(container), {
  onerror: (error) => logger.error('Transport error', { error: error.message }),
});

logger.info(`${SERVER_NAME} ${SERVER_VERSION} listening on stdio`);

let closing = false;
async function shutdown(reason: string, exitCode: number): Promise<void> {
  if (closing) return;
  closing = true;
  logger.info(`Shutting down: ${reason}`);
  try {
    await handle.close();
  } finally {
    process.exit(exitCode);
  }
}

process.on('SIGINT', () => void shutdown('SIGINT', 0));
process.on('SIGTERM', () => void shutdown('SIGTERM', 0));
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', {
    error: error.message,
    stack: error.stack,
  });
  void shutdown('uncaughtException', 1);
});
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', { reason: String(reason) });
  void shutdown('unhandledRejection', 1);
});
