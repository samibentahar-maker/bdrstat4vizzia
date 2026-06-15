#!/usr/bin/env node
/**
 * Minimal MCP (Model Context Protocol) server — TypeScript starter.
 *
 * This is a deliberately small, well-commented skeleton you can grow into a
 * real server. It uses the high-level `McpServer` API from the official SDK
 * and the stdio transport (the client launches this process and talks to it
 * over stdin/stdout using JSON-RPC).
 *
 * It exposes:
 *   - one example TOOL     ("add")   — something the model can call
 *   - one example RESOURCE ("greeting://{name}") — read-only data the model can fetch
 *
 * To register more capabilities, copy the patterns below. See the README for
 * how to build this and wire it into Claude Code.
 */

import {
  McpServer,
  ResourceTemplate,
} from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "bdrstat-mcp-server",
  version: "1.0.0",
});

// --- Example tool ----------------------------------------------------------
// Tools are functions the model can invoke. `inputSchema` is a plain object of
// Zod validators (a "shape"), not a `z.object(...)`. The SDK validates the
// arguments against it before calling your handler.
server.registerTool(
  "add",
  {
    title: "Add numbers",
    description: "Add two numbers together and return the sum.",
    inputSchema: {
      a: z.number().describe("First addend"),
      b: z.number().describe("Second addend"),
    },
  },
  async ({ a, b }) => ({
    content: [{ type: "text", text: `${a} + ${b} = ${a + b}` }],
  }),
);

// --- Example resource ------------------------------------------------------
// Resources are read-only pieces of data addressed by a URI. This one uses a
// `ResourceTemplate` with a parameter ({name}) that the client fills in when
// reading it. (A plain URI string would be a *static* resource instead, and
// its handler would not receive template variables.) `list: undefined` opts
// out of resource enumeration explicitly.
server.registerResource(
  "greeting",
  new ResourceTemplate("greeting://{name}", { list: undefined }),
  {
    title: "Greeting",
    description: "A friendly greeting for the given name.",
  },
  async (uri, { name }) => ({
    contents: [
      {
        uri: uri.href,
        text: `Hello, ${name}! 👋`,
      },
    ],
  }),
);

// --- Boot ------------------------------------------------------------------
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // NOTE: never write to stdout — the stdio transport reserves it for the
  // JSON-RPC protocol. Use stderr for logs.
  console.error("bdrstat-mcp-server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error starting MCP server:", err);
  process.exit(1);
});
