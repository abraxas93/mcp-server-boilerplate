import type { McpServer } from '@modelcontextprotocol/server';
import type { IContainer } from '../container/index.js';
import { registerAddTwoNumbersTool } from './add-two-numbers.js';
import { registerEchoTool } from './echo.js';
import { registerGetTimeTool } from './get-time.js';

/** Add new tools here. */
export function registerTools(server: McpServer, container: IContainer): void {
  registerEchoTool(server);
  registerAddTwoNumbersTool(server, container);
  registerGetTimeTool(server);
}
