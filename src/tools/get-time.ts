import type { CallToolResult, McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';

export const getTimeOutputSchema = z.object({
  iso: z.string().describe('Current time, ISO 8601, UTC'),
  epochMs: z.number().describe('Milliseconds since the Unix epoch'),
});

export function getTime(now: Date = new Date()): CallToolResult {
  const iso = now.toISOString();
  return {
    content: [{ type: 'text', text: `Current time: ${iso}` }],
    structuredContent: { iso, epochMs: now.getTime() },
  };
}

export function registerGetTimeTool(server: McpServer): void {
  // A tool without parameters needs no inputSchema and no placeholder argument.
  server.registerTool(
    'get_time',
    {
      title: 'Current time',
      description: 'Get the current server time (UTC)',
      outputSchema: getTimeOutputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    () => getTime(),
  );
}
