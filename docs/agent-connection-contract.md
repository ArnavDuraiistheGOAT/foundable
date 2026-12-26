# Agent connection contract

This document describes a proposed integration boundary. It is not a claim that Foundable currently exposes this interface.

## Supported connection styles

### MCP

Prefer MCP when an agent exposes tools/resources through a compatible MCP server. The connector should discover available tools, record their descriptions and input schemas, and expose only user-approved tools to the orchestrator.

### OpenAI-compatible API

Support an explicitly configured endpoint that implements a documented chat-completions or responses-style contract. Require an allowlisted provider or verified endpoint in production; do not turn the connector into an unrestricted URL proxy.

### Custom API

Use a versioned adapter interface for providers with a documented task submission and status/result API.

## Proposed normalized agent record

```ts
type AgentManifest = {
  id: string;
  name: string;
  description: string;
  protocol: "mcp" | "openai-compatible" | "custom";
  capabilities: string[];
  inputSchema?: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;
  permissions: string[];
  timeoutSeconds: number;
};
```

## Proposed execution lifecycle

1. Ted creates a task brief with expected output and constraints.
2. The matcher selects from agents the user has connected and authorized.
3. The orchestrator checks the agent's declared capabilities and required permissions.
4. The user approves sensitive actions before execution.
5. The connector invokes the agent with a scoped task payload.
6. The connector records status, latency, cost metadata when available, and a redacted result.
7. The evaluator checks the result against task-specific criteria.
8. Ted combines validated outputs and reports partial failures clearly.

## Normalized execution states

- `queued`
- `running`
- `needs_approval`
- `completed`
- `failed`
- `timed_out`
- `cancelled`

## Reliability signals

Do not rank agents using success rate alone. Track task category, sample size, user rating, schema validity, timeout rate, cost where known, and recency. Keep unverified metrics visibly labeled.