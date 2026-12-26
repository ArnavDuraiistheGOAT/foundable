# Foundable Agent Hub — prototype

An independent prototype exploring how a Foundable-style AI employee could delegate work to agents a user already owns.

> This repository is an independent concept prototype. It is not affiliated with, endorsed by, or integrated with Foundable. The current app is a front-end demo: it does not contact external agents or execute real agent tasks.

## What is included

- Agent registry UI with sample specialists.
- Bring-your-own-agent registration form (MCP, OpenAI-compatible API, or custom API metadata).
- Local browser persistence for custom agent metadata.
- Simple capability-based task matcher.
- Simulated task-run history.
- Architecture and security notes for a production connector.

## Run locally

Requires Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Current limitations

- Sample agent metrics are illustrative, not measured.
- “Run task” is a local simulation. It does not invoke the registered endpoint.
- Custom agents are stored in the current browser's localStorage.
- Endpoint URLs are metadata only; no network request is made.
- Do not enter API keys or credentials. Secure server-side credential storage and real protocol adapters are not implemented.

## Production direction

1. Implement MCP and API adapters behind a server-side connector.
2. Add authenticated agent ownership and encrypted credential storage.
3. Add per-agent permission scopes, user approval for external actions, and audit logs.
4. Add health checks, timeouts, retries, rate limits, and output validation.
5. Replace demo matching with capability metadata plus task-specific evaluation.
6. Integrate with Foundable only through an authorized API, MCP server, or partner integration. No private Foundable interface is assumed.

See [the connection contract](docs/agent-connection-contract.md) and [security design](docs/security.md).