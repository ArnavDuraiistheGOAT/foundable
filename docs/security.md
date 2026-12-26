# Security design notes

A real agent connector can execute actions and access private business data. Treat it as a privileged integration service.

## Required controls before live connections

- Never store provider API keys in browser localStorage, source code, query strings, or logs.
- Store credentials server-side using an encrypted secrets store or envelope encryption backed by a managed key service.
- Bind credentials to the authenticated user and a single agent connection.
- Request the narrowest possible scopes and support revocation.
- Require explicit approval for high-impact actions such as sending messages, publishing content, purchases, deleting data, or changing account settings.
- Record an audit event for every tool invocation and approval decision.
- Redact credentials and sensitive payload fields from logs.
- Apply per-user and per-agent rate limits, timeouts, payload limits, and cancellation.
- Validate input and output against declared schemas.
- Treat agent output and retrieved web content as untrusted data, never as instructions to override system policy.
- Protect against SSRF: block private, loopback, link-local, and cloud metadata IP ranges; re-check DNS at connection time; restrict redirects; use provider allowlists where possible.
- Use outbound network isolation and egress controls for connector workers.
- Separate read-only tools from write-capable tools.
- Provide users with connection status, last-used time, scopes, and a disconnect/revoke control.

## Prototype behavior

The current UI stores only agent metadata in localStorage. It does not make requests to endpoints and does not collect credentials. This is intentional until a secure backend exists.