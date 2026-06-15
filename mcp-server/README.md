# bdrstat-mcp-server

A minimal **TypeScript** [Model Context Protocol](https://modelcontextprotocol.io)
server starter, using the **stdio** transport. Use it as a base for building
your own tools, resources, and prompts.

It ships with two examples:

- a **tool** — `add` (adds two numbers)
- a **resource** — `greeting://{name}` (returns a greeting)

## Prerequisites

- Node.js **18+**
- npm (or pnpm/yarn)

## Install & build

```bash
cd mcp-server
npm install
npm run build      # compiles src/ -> dist/
```

During development you can keep the compiler running:

```bash
npm run dev        # tsc --watch
```

## Run it

The server speaks JSON-RPC over stdio, so you normally don't run it by hand —
the MCP client launches it. To do a quick smoke test that it boots:

```bash
node dist/index.js
# -> prints "bdrstat-mcp-server running on stdio" on stderr, then waits
# (Ctrl-C to exit)
```

## Add it to Claude Code (local CLI)

From your local terminal, register the built server as a stdio MCP server.
Use an **absolute path** to `dist/index.js`:

```bash
claude mcp add bdrstat-dev -- node /absolute/path/to/mcp-server/dist/index.js
```

Then start (or restart) Claude Code. Verify it loaded with:

```bash
claude mcp list
```

Inside a session, `/mcp` shows connected servers and their tools. Try asking
Claude to use the `add` tool, or to read `greeting://World`.

> Tip: scope flags control where the config is written — `--scope local`
> (default, this machine), `--scope project` (a committed `.mcp.json`), or
> `--scope user` (all your projects).

## Project-scoped config (commit to the repo)

If you'd rather check the server into the repo so teammates get it
automatically, add a `.mcp.json` at the repo root:

```json
{
  "mcpServers": {
    "bdrstat-dev": {
      "command": "node",
      "args": ["mcp-server/dist/index.js"]
    }
  }
}
```

(Build first so `dist/` exists.)

## Extending it

Open [`src/index.ts`](src/index.ts) and copy the example patterns:

- **Tools** — `server.registerTool(name, { title, description, inputSchema }, handler)`.
  `inputSchema` is a plain object of [Zod](https://zod.dev) validators.
- **Resources** — `server.registerResource(name, uriOrTemplate, metadata, handler)`.
- **Prompts** — `server.registerPrompt(name, { title, description, argsSchema }, handler)`.

Re-run `npm run build` (or `npm run dev`) after changes, then restart the
server in your client.

## Layout

```
mcp-server/
├── package.json
├── tsconfig.json
├── src/
│   └── index.ts     # server entry point + example tool & resource
└── dist/            # build output (git-ignored)
```
