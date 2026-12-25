import type { CallToolResult, McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import type { IContainer } from '../container/index.js';

export const addTwoNumbersInputSchema = z.object({
  a: z.number().describe('First number'),
  b: z.number().describe('Second number'),
});

export const addTwoNumbersOutputSchema = z.object({
  sum: z.number().describe('a + b'),
});

export type AddTwoNumbersParams = z.infer<typeof addTwoNumbersInputSchema>;

type Deps = Pick<IContainer, 'mathService' | 'errorService'>;

/**
 * The SDK validates `params` against the input schema before this runs,
 * so the handler only deals with failures of the work itself.
 */
export function addTwoNumbers(
  { mathService, errorService }: Deps,
  params: AddTwoNumbersParams,
): CallToolResult {
  try {
    const sum = mathService.add(params.a, params.b);
    if (!Number.isFinite(sum)) {
      throw new RangeError('Result is not a finite number');
    }
    return {
      content: [{ type: 'text', text: `${params.a} + ${params.b} = ${sum}` }],
      structuredContent: { sum },
    };
  } catch (error) {
    return errorService.toToolResult(error, {
      operation: 'add',
      params,
    });
  }
}

export function registerAddTwoNumbersTool(
  server: McpServer,
  container: IContainer,
): void {
  server.registerTool(
    'add',
    {
      title: 'Add two numbers',
      description: 'Add two numbers together',
      inputSchema: addTwoNumbersInputSchema,
      outputSchema: addTwoNumbersOutputSchema,
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    (params) => addTwoNumbers(container, params),
  );
}
