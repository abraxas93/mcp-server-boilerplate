import type { CallToolResult, McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';

export const echoInputSchema = z.object({
  text: z.string().describe('Text to echo back'),
});

export type EchoParams = z.infer<typeof echoInputSchema>;

export function echo({ text }: EchoParams): CallToolResult {
  return { content: [{ type: 'text', text: `Echo: ${text}` }] };
}

export function registerEchoTool(server: McpServer): void {
  server.registerTool(
    'echo',
    {
      title: 'Echo',
      description: 'Echo back the input text',
      inputSchema: echoInputSchema,
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    echo,
  );
}
