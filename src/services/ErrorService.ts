import type { CallToolResult } from '@modelcontextprotocol/server';
import type { Logger } from '../logger.js';

export interface IErrorContext {
  operation: string;
  params?: Record<string, unknown>;
}

export interface IErrorService {
  /** Turns a failure inside a tool into a tool result the model can read and react to. */
  toToolResult(error: unknown, context: IErrorContext): CallToolResult;
}

export class ErrorService implements IErrorService {
  constructor(private readonly logger: Logger) {}

  toToolResult(error: unknown, context: IErrorContext): CallToolResult {
    const message = error instanceof Error ? error.message : String(error);

    // Details stay in the server log; the client gets the message only.
    this.logger.error(`${context.operation} failed`, {
      error: message,
      stack: error instanceof Error ? error.stack : undefined,
      params: context.params,
    });

    return {
      content: [
        { type: 'text', text: `${context.operation} failed: ${message}` },
      ],
      isError: true,
    };
  }
}
