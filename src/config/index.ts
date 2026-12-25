import { createRequire } from 'node:module';

// Resolves from both src/config (tsx, vitest) and dist/config (build).
const pkg = createRequire(import.meta.url)('../../package.json') as {
  name: string;
  version: string;
};

export const SERVER_NAME = pkg.name;
export const SERVER_VERSION = pkg.version;

export const LOG_LEVELS = ['debug', 'info', 'warn', 'error'] as const;
export type LogLevel = (typeof LOG_LEVELS)[number];

function parseLogLevel(value: string | undefined): LogLevel {
  return LOG_LEVELS.find((level) => level === value) ?? 'info';
}

// Environment comes from the MCP client's config, or from `node --env-file=.env`.
export const LOG_LEVEL = parseLogLevel(process.env.LOG_LEVEL);
