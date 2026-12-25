import type { McpServer } from '@modelcontextprotocol/server';
import { SERVER_NAME, SERVER_VERSION } from '../config/index.js';

export const SERVER_INFO_URI = 'config://server-info';

export function registerServerInfoResource(server: McpServer): void {
  server.registerResource(
    'server-info',
    SERVER_INFO_URI,
    {
      title: 'Server information',
      description: 'Name, version and runtime of this MCP server',
      mimeType: 'application/json',
    },
    (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(
            {
              name: SERVER_NAME,
              version: SERVER_VERSION,
              node: process.version,
            },
            null,
            2,
          ),
        },
      ],
    }),
  );
}
