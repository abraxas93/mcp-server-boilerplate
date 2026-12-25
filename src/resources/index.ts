import type { McpServer } from '@modelcontextprotocol/server';
import { registerExampleTextResource } from './example-text.js';
import { registerServerInfoResource } from './server-info.js';

/** Add new resources here. */
export function registerResources(server: McpServer): void {
  registerExampleTextResource(server);
  registerServerInfoResource(server);
}
