import { McpServer } from '@modelcontextprotocol/server';
import { SERVER_NAME, SERVER_VERSION } from './config/index.js';
import type { IContainer } from './container/index.js';
import { registerPrompts } from './prompts/index.js';
import { registerResources } from './resources/index.js';
import { registerTools } from './tools/index.js';

/**
 * Builds a fresh server instance. The serving entry calls this once per
 * connection (stdio) or per request (HTTP), so keep it cheap and keep shared
 * state in the container, not in the instance.
 */
export function createServer(container: IContainer): McpServer {
  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    {
      instructions:
        'Example server: echo, add and get_time tools, two resources and one prompt.',
    },
  );

  registerTools(server, container);
  registerResources(server);
  registerPrompts(server);

  return server;
}
