import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import createContainer from '../src/container/index.js';
import type { Logger } from '../src/logger.js';
import { createServer } from '../src/server.js';

const silentLogger: Logger = {
  debug: () => {},
  info: () => {},
  warn: () => {},
  error: () => {},
};

/** Exercises the server through the protocol, the way a real client does. */
describe('server over MCP', () => {
  let client: Client;

  beforeEach(async () => {
    const server = createServer(createContainer({ logger: silentLogger }));
    const [clientTransport, serverTransport] =
      InMemoryTransport.createLinkedPair();
    client = new Client({ name: 'test-client', version: '0.0.0' });
    await Promise.all([
      server.connect(serverTransport),
      client.connect(clientTransport),
    ]);
  });

  afterEach(async () => {
    await client.close();
  });

  test('lists tools with schemas and annotations', async () => {
    const { tools } = await client.listTools();

    expect(tools.map((tool) => tool.name).sort()).toEqual([
      'add',
      'echo',
      'get_time',
    ]);
    const add = tools.find((tool) => tool.name === 'add');
    expect(add?.inputSchema.required).toEqual(['a', 'b']);
    expect(add?.outputSchema).toBeDefined();
    expect(add?.annotations?.readOnlyHint).toBe(true);
  });

  test('calls a tool and returns structured content', async () => {
    const result = await client.callTool({
      name: 'add',
      arguments: { a: 2, b: 3 },
    });

    expect(result.isError).toBeFalsy();
    expect(result.structuredContent).toEqual({ sum: 5 });
    expect(result.content).toEqual([{ type: 'text', text: '2 + 3 = 5' }]);
  });

  test('calls a tool that takes no arguments', async () => {
    const result = await client.callTool({ name: 'get_time' });

    expect(result.isError).toBeFalsy();
    expect(result.structuredContent).toEqual({
      iso: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
      epochMs: expect.any(Number),
    });
  });

  test.each([
    { name: 'echo', arguments: {} },
    { name: 'add', arguments: { a: '1', b: 2 } },
    { name: 'add' },
  ])('rejects invalid arguments: %o', async (params) => {
    const outcome = await client.callTool(params).then(
      (result) => ({ isError: result.isError === true }),
      () => ({ isError: true }),
    );

    expect(outcome.isError).toBe(true);
  });

  test('rejects an unknown tool', async () => {
    await expect(client.callTool({ name: 'nope' })).rejects.toThrow();
  });

  test('lists and reads resources', async () => {
    const { resources } = await client.listResources();
    expect(resources.map((resource) => resource.uri).sort()).toEqual([
      'config://server-info',
      'example://hello.txt',
    ]);

    const { contents } = await client.readResource({
      uri: 'config://server-info',
    });
    const first = contents[0];
    expect(first && 'text' in first && JSON.parse(first.text)).toMatchObject({
      name: 'mcp-server-boilerplate',
    });

    await expect(client.readResource({ uri: 'x://missing' })).rejects.toThrow();
  });

  test('lists and renders prompts', async () => {
    const { prompts } = await client.listPrompts();
    expect(prompts.map((prompt) => prompt.name)).toEqual([
      'system-instructions',
    ]);

    const prompt = await client.getPrompt({
      name: 'system-instructions',
      arguments: { language: 'French' },
    });
    expect(prompt.messages).toHaveLength(1);
    expect(prompt.messages[0]?.role).toBe('user');
    expect(prompt.messages[0]?.content).toMatchObject({
      type: 'text',
      text: expect.stringContaining('French'),
    });
  });
});
