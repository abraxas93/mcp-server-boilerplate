# MCP Server Boilerplate

A TypeScript starting point for a [Model Context Protocol](https://modelcontextprotocol.io/) server
that runs over stdio. It ships three example tools, two resources and one prompt, with tests that
exercise them through the protocol.

## What it uses

| Part       | Choice                                                                |
| ---------- | --------------------------------------------------------------------- |
| Runtime    | Node.js 22 or newer, ES modules                                       |
| MCP SDK    | `@modelcontextprotocol/server` 2.x (`McpServer`, `serveStdio`)        |
| Protocol   | Revision `2026-07-28`; clients that still open with `initialize` work |
| Validation | Zod 4; the SDK validates tool arguments and builds the JSON Schema    |
| Tests      | Vitest, plus `@modelcontextprotocol/client` for protocol-level tests  |
| Lint       | ESLint 10 (flat config), typescript-eslint, Prettier                  |

## Quick start

```bash
git clone https://github.com/abraxas93/mcp-server-boilerplate.git
cd mcp-server-boilerplate
npm install
npm run build
npm start
```

The server talks JSON-RPC on stdin and stdout, so `npm start` prints nothing useful by itself.
To try it by hand, open the MCP Inspector:

```bash
npm run inspect
```

To use it from an MCP client, point the client at the built entry file:

```json
{
  "mcpServers": {
    "mcp-server-boilerplate": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-server-boilerplate/dist/index.js"]
    }
  }
}
```

## Scripts

| Script                 | What it does                             |
| ---------------------- | ---------------------------------------- |
| `npm run dev`          | Run from source and restart on change    |
| `npm run build`        | Compile `src/` to `dist/`                |
| `npm start`            | Run the built server                     |
| `npm test`             | Run the tests once                       |
| `npm run test:watch`   | Run the tests in watch mode              |
| `npm run typecheck`    | Type-check `src/` and `test/`            |
| `npm run lint`         | Run ESLint (`lint:fix` to fix)           |
| `npm run format:check` | Check formatting (`format` to rewrite)   |
| `npm run inspect`      | Build, then open the server in Inspector |

## Project structure

```
src/
├── index.ts          # Entry point: serves stdio, handles shutdown
├── server.ts         # createServer(): builds an McpServer and registers everything
├── config/           # Name, version, LOG_LEVEL
├── container/        # Dependency container: logger and services
├── logger.ts         # JSON lines to stderr
├── services/         # Business logic (MathService) and error mapping (ErrorService)
├── tools/            # One file per tool, registered in tools/index.ts
├── resources/        # One file per resource, registered in resources/index.ts
└── prompts/          # One file per prompt, registered in prompts/index.ts
test/
├── add-two-numbers.test.ts   # Unit test of a tool handler with mocked services
└── server.test.ts            # Client and server linked in memory, through the protocol
```

`createServer(container)` returns a fresh `McpServer`. The serving entry calls it once per
connection, so shared state belongs in the container, not in the server instance.

## What is included

**Tools**

| Name       | Arguments                 | Result                                         |
| ---------- | ------------------------- | ---------------------------------------------- |
| `echo`     | `text` (string)           | Text                                           |
| `add`      | `a`, `b` (finite numbers) | Text and `structuredContent: { sum }`          |
| `get_time` | none                      | Text and `structuredContent: { iso, epochMs }` |

Each tool declares a `title` and `annotations` (`readOnlyHint` and so on). `add` and `get_time`
also declare an `outputSchema`.

**Resources**

| URI                    | Type               | Content                            |
| ---------------------- | ------------------ | ---------------------------------- |
| `example://hello.txt`  | `text/plain`       | A fixed greeting                   |
| `config://server-info` | `application/json` | Server name, version, Node version |

**Prompts**

| Name                  | Arguments             | Content                                 |
| --------------------- | --------------------- | --------------------------------------- |
| `system-instructions` | `language` (optional) | Role and policy text, as a user message |

## Adding a tool

1. Create `src/tools/my-tool.ts`:

   ```typescript
   import type {
     CallToolResult,
     McpServer,
   } from '@modelcontextprotocol/server';
   import * as z from 'zod/v4';
   import type { IContainer } from '../container/index.js';

   export const myToolInputSchema = z.object({
     input: z.string().describe('Input parameter'),
   });

   export type MyToolParams = z.infer<typeof myToolInputSchema>;

   export function myTool(
     { errorService }: Pick<IContainer, 'errorService'>,
     params: MyToolParams,
   ): CallToolResult {
     try {
       return { content: [{ type: 'text', text: `Result: ${params.input}` }] };
     } catch (error) {
       return errorService.toToolResult(error, {
         operation: 'my_tool',
         params,
       });
     }
   }

   export function registerMyTool(
     server: McpServer,
     container: IContainer,
   ): void {
     server.registerTool(
       'my_tool',
       {
         title: 'My tool',
         description: 'What this tool does, written for the model',
         inputSchema: myToolInputSchema,
         annotations: { readOnlyHint: true },
       },
       (params) => myTool(container, params),
     );
   }
   ```

2. Call `registerMyTool(server, container)` in `src/tools/index.ts`.
3. Add a test. `test/server.test.ts` shows how to call a tool through a real client.

Resources and prompts follow the same pattern with `server.registerResource` and
`server.registerPrompt`; see `src/resources/` and `src/prompts/`.

## Errors

- **Invalid arguments.** The SDK checks arguments against `inputSchema` before the handler runs
  and answers with an `isError: true` result that names the bad field. Handlers do not re-validate.
- **A failure inside a tool.** Return an `isError: true` result so the model can read the message
  and react. `ErrorService.toToolResult` does this and logs the details to stderr.
- **Unknown tool, resource or prompt.** The SDK answers with JSON-RPC error `-32602`.

## Logging

On a stdio server stdout carries the protocol, and any other output on it breaks the connection.
Log through `container.logger`, which writes JSON lines to stderr. ESLint rejects `console.*` for
this reason. `LOG_LEVEL` (`debug`, `info`, `warn`, `error`) sets the minimum level; the default is
`info`.

Set environment variables in the MCP client's configuration, or keep them in a `.env` file and
start with `node --env-file=.env dist/index.js`. See `.env.example`.

## Docker

```bash
docker build -t mcp-server-boilerplate .
docker run -i --rm mcp-server-boilerplate
```

Use `-i` without `-t`: the server needs stdin, and a terminal would corrupt the stream. No port is
published, because the transport is stdio.

## Serving over HTTP

This template serves stdio only. `createServer` is transport-independent, so an HTTP entry point
can reuse it: see the SDK's [serving guide](https://ts.sdk.modelcontextprotocol.io/v2/serving/http)
and the adapters `@modelcontextprotocol/node`, `express`, `fastify` and `hono`. A server reachable
over a network also needs authorization, which this template does not include.

## License

ISC
