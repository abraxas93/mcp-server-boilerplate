import type { McpServer } from '@modelcontextprotocol/server';

export const EXAMPLE_TEXT_URI = 'example://hello.txt';

export function registerExampleTextResource(server: McpServer): void {
  server.registerResource(
    'example-text',
    EXAMPLE_TEXT_URI,
    {
      title: 'Example text',
      description: 'A simple example text resource',
      mimeType: 'text/plain',
    },
    (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'text/plain',
          text: 'Hello from the MCP server! This is an example text resource.',
        },
      ],
    }),
  );
}
