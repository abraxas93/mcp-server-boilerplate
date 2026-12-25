import type { McpServer } from '@modelcontextprotocol/server';
import { registerSystemInstructionsPrompt } from './system-instructions.js';

/** Add new prompts here. */
export function registerPrompts(server: McpServer): void {
  registerSystemInstructionsPrompt(server);
}
