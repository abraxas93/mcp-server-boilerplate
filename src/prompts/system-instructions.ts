import type { GetPromptResult, McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';

export const systemInstructionsArgsSchema = z.object({
  language: z
    .string()
    .optional()
    .describe('Language to answer in; defaults to the language of the request'),
});

export type SystemInstructionsArgs = z.infer<
  typeof systemInstructionsArgsSchema
>;

export function systemInstructions({
  language,
}: SystemInstructionsArgs): GetPromptResult {
  const text = [
    '# Role',
    'You are a helpful assistant that can answer questions and help with tasks.',
    '',
    '# Policy',
    language
      ? `- You answer in ${language}.`
      : "- You answer in the language of the user's request.",
  ].join('\n');

  return {
    description: 'Plain instructions to be used as a system prompt',
    // MCP prompt messages have no "system" role: instructions go in as a user message.
    messages: [{ role: 'user', content: { type: 'text', text } }],
  };
}

export function registerSystemInstructionsPrompt(server: McpServer): void {
  server.registerPrompt(
    'system-instructions',
    {
      title: 'System instructions',
      description: 'Plain instructions to be used as a system prompt',
      argsSchema: systemInstructionsArgsSchema,
    },
    systemInstructions,
  );
}
