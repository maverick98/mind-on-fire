# Lesson 10: Plugins, skills and MCP: what connects to what?

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

An integration may expose a connected service or reusable workflow. A visible service name is not proof that the account is connected or a tool is callable.

## Why this layer follows

Tool discovery is how the agent learns which actions are currently exposed. Protocol and workflow concepts should not be mistaken for a model architecture.

## Under the hood

A skill provides reusable guidance. A plugin can package guidance and connections. MCP is a protocol for exposing tools and resources. Runtime namespacing helps identify a tool’s provider. Availability, authentication and operation-level authorization remain separate checks. Read an advertised description before using a tool; validate the returned result rather than assuming success.

## Theory

Think of a typed function boundary: a name identifies an operation, a schema describes acceptable arguments, and a result/error contract describes observations. Type validation can reject malformed requests but cannot prove that a well-formed request is appropriate, authorized or semantically correct.

## Mathematical model

f:Args\rightarrow Result\cup Error

- Arguments must satisfy the interface schema.
- Authorization and semantic preconditions are additional predicates.
- A result must be correlated with the call that produced it before it is treated as evidence.

In a toy registry each of x providers exposes exactly two tool names, with no collisions after namespacing. The registry has 2x names.

## Experiment

Describe one hypothetical file-search integration using provider, tool name, arguments, result and failure cases. Do not connect any accounts.

## Explain it back

Why can a connected retrieval service return stale evidence without a protocol error?

Worked reasoning: The protocol may have correctly returned the service’s current indexed result. Freshness and source adequacy are semantic properties that need separate evaluation.

## Sources

- [MCP](https://learn.chatgpt.com/docs/extend/mcp)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
