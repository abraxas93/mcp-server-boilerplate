import { LOG_LEVEL, LOG_LEVELS, type LogLevel } from './config/index.js';

export interface Logger {
  debug(message: string, data?: unknown): void;
  info(message: string, data?: unknown): void;
  warn(message: string, data?: unknown): void;
  error(message: string, data?: unknown): void;
}

/**
 * Writes one JSON line per entry to stderr.
 * On a stdio server stdout carries JSON-RPC, so nothing else may be written to it.
 */
export function createLogger(minLevel: LogLevel = LOG_LEVEL): Logger {
  const threshold = LOG_LEVELS.indexOf(minLevel);

  const write = (level: LogLevel, message: string, data?: unknown): void => {
    if (LOG_LEVELS.indexOf(level) < threshold) return;
    const entry = { time: new Date().toISOString(), level, message, data };
    process.stderr.write(`${JSON.stringify(entry)}\n`);
  };

  return {
    debug: (message, data) => write('debug', message, data),
    info: (message, data) => write('info', message, data),
    warn: (message, data) => write('warn', message, data),
    error: (message, data) => write('error', message, data),
  };
}
