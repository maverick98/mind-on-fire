# MCP: from a visible tool action to a versioned connection protocol

Version baseline: 2026-07-28. Checked 5 December 2026. Recommended after Lesson 21.

Start with “read the study notes.” You have learned what a tool call means. Now trace how a host discovers an external capability, exposes an appropriate tool to its model, sends a versioned request, validates the observation and incorporates it into a later response.

This lecture distinguishes the current 2026-07-28 specification from the initialize-based 2025-11-25 revision used in many tutorials. It does not assume that every installed integration has migrated. The deterministic example is an original text-only teaching server dispatcher, with no network, OAuth or complete SDK implementation.

## 1. Host, client, server and the model are different participants

The host is the application coordinating the user’s work. An MCP client is a connector managed by that host. A server exposes supported capabilities. The model can help choose an action, but the host/client layer sends protocol messages and processes responses. “The model called MCP” is shorthand that hides these boundaries.

Use our study-notes task: the host receives your request; a client reaches a notes service; the model receives selected tool descriptions and evidence through the host’s input construction. MCP does not require the server to see the full conversation or to use the same model. A configured server might run locally as a process or remotely as a service.

An MCP connection does not itself specify inference placement. A host can use a hosted model while connecting to a local stdio server. It can use the same model while connecting to a remote HTTP server. Draw model traffic and tool traffic as separate edges, each with its own data and access boundary.

User\rightarrow Host\leftrightarrow Model,\qquad Host[Client]\leftrightarrow MCPServer

The diagram separates conditional model computation from capability invocation. Count processes and network boundaries from deployment evidence, not from the number of boxes.

[Primary reference: Architecture](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture)

### Explain it back

Give two deployments with the same model endpoint but different MCP server locations.

Worked reasoning: Hosted model plus local stdio service; the same hosted model plus a remote Streamable HTTP service. Tool latency and data exposure differ even when model placement does not.

## 2. Versioning: current requests versus the older handshake

The official current revision checked for this lecture is 2026-07-28. Its requests carry protocol version and client capabilities in _meta. The server accepts or rejects each request independently. server/discover is a required server operation that a client may use to learn versions and capabilities before other calls; a client is not required to call it first.

The earlier 2025-11-25 revision instead begins with initialize, an initialization response and notifications/initialized. That sequence is historical protocol behavior, not the mandatory opening exchange for the current revision. A dual-era implementation needs explicit compatibility handling; changing a date string in an old tutorial is insufficient.

In the current request explorer, inspect io.modelcontextprotocol/protocolVersion and io.modelcontextprotocol/clientCapabilities in params._meta. Client identity metadata is descriptive; it is not an authentication credential. On HTTP, version metadata is also represented according to the binding’s header rules. Follow the pinned schema rather than inferring requirements from a shortened documentation example.

After reading this section, revisit the course’s pinned historical Codex code. It can establish behavior for that snapshot, but it cannot prove which MCP revision a live external integration currently implements. Capture the actual version negotiation or request metadata when making that claim.

V_{chosen}\in V_{client}\cap V_{server}

Version-set intersection is a compatibility condition, not an authorization check. An unsupported version should produce a controlled compatibility error, not a silent reinterpretation of fields.

[Primary reference: Versioning and compatibility](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning)

### Explain it back

How would you diagnose a tutorial that works against a legacy server but fails against a modern-only server?

Worked reasoning: Identify both supported revisions and transport behavior, inspect the actual error and use a version-consistent SDK/flow. Do not combine initialize assumptions, modern metadata and result shapes opportunistically.

## 3. Tools, resources and prompts: three different contracts

A tool exposes an invocable operation with a name and input schema. A resource exposes data addressed by URI. A prompt exposes a reusable message template with arguments. These describe different host interactions, even when they ultimately use the same database or repository.

For our task, notes/read can be a tool accepting a document identifier; notes://study can identify a resource; review_notes can be a prompt template. Listing a tool or resource is discovery, not execution or proof that its content was supplied to the model. The host still chooses what to invoke or include.

A schema validates shape, not task appropriateness. The server must enforce real access and business rules. A description or read-only hint should not be trusted as an operating-system permission boundary. Inspect the tool’s observed effect and the identity/scope under which it operates.

Large registries add prompt size and selection difficulty. Discovering or exposing only relevant capabilities can reduce overhead, but capability filtering must not conceal required constraints. Evaluate both the cost of descriptions and whether the right operation remains reachable.

Tool:Args\rightarrow Result,\quad Resource:URI\rightarrow Content,\quad Prompt:Params\rightarrow Messages

These are conceptual signatures. A uniform JSON encoding does not erase their semantic differences. A URI identifies a resource but does not grant access to it.

[Primary reference: Tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)

### Explain it back

Explain how progressive tool discovery can reduce token overhead and introduce a selection failure.

Worked reasoning: Fewer exposed descriptions reduce input size, but filtering can omit the needed operation. Measure description tokens and successful capability selection on held-out tasks.

## 4. Transports, framing, results and errors

MCP uses JSON-RPC messages over a declared transport. Stdio carries newline-delimited messages through a client-launched subprocess. Streamable HTTP sends messages to an HTTP endpoint and can deliver a JSON response or request-scoped SSE. A transport defines framing/delivery and cancellation mechanics; it is not the model’s neural network.

Keep stdout framing separate from diagnostics in a stdio implementation. A log line on the protocol channel can corrupt parsing. For HTTP, validate the binding’s metadata and authorization rules rather than copying assumptions from a local process. Neither transport removes the need for input and result checks.

In the pinned current examples, complete results use resultType: complete. Tool execution errors can be represented by a tool result with isError: true, while malformed protocol requests have JSON-RPC errors. A successful transport response can therefore carry a failed business operation. The host must inspect the actual payload.

Cancellation is also transport-specific. Closing an observation channel or sending a cancellation notification does not imply rollback of already completed effects. Use the binding’s defined behavior and reconcile important external state when outcomes are uncertain.

Success_{task}\ne Success_{HTTP}\ne Valid_{JSON}

Each predicate answers a different question. A valid response can report a failure. Conversely, losing a response can leave a completed server-side effect unobserved.

[Primary reference: Transport bindings](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports)

### Explain it back

Design a test distinguishing malformed JSON-RPC from a valid call whose underlying document is unavailable.

Worked reasoning: The malformed request should fail at the protocol boundary; the valid operation should return the documented tool/business failure. Assert that neither is misreported as retrieved document content.

## 5. Stateful work, tasks and migration traps

The current core protocol’s stateless request model does not mean the service has no persistent business state. Document stores, databases and job systems remain stateful. Explicit handles and optional extensions let applications observe longer-lived work without assuming hidden per-connection protocol state.

MCP Tasks is an opt-in extension for long-running operations. Where supported and negotiated, a server can return a durable task handle, expose status and retrieve a final result later. This invalidates the simplistic comparison “MCP can only do instant calls; only A2A has tasks.” The abstractions and schemas still differ.

The currently documented Tasks extension uses its own statuses and methods such as tasks/get and tasks/update. Do not reuse A2A task enums or copy an older MCP Tasks draft into the current extension without checking its version. Our lab does not implement that extension; it shows where negotiation and dispatch would be required.

Similarly, roots, sampling and logging have historical APIs that are deprecated in the current revision. Study them when reading the pinned older source, but label that era. Deprecation is not the same as immediate removal or proof that a live host refuses the feature.

Stateless_{protocol}\not\Rightarrow Stateless_{business}

A self-contained authenticated request can read or mutate a durable job record. Persistence lives in the application contract rather than being inferred from one connection’s lifetime.

[Primary reference: Tasks extension](https://modelcontextprotocol.io/extensions/tasks/overview)

### Explain it back

Why is “MCP has no state” an inadequate comparison with A2A?

Worked reasoning: It confuses modern core request semantics with persistent application state and ignores opt-in task extensions. Compare the actual interface, lifecycle and required guarantees instead.

## 6. Authorization, context cost and a bounded implementation

An HTTP MCP service can act as a protected resource using the specified authorization flow. Stdio has different credential handling. Discovery metadata and a tool’s schema are not substitutes for authenticated request scopes. Avoid assuming that a token issued for one resource may be forwarded to a different downstream service.

Returned resource text, prompt templates and tool descriptions can contain adversarial instructions. Preserve provenance and allow only authorized effects. MCP standardizes interaction; it does not automatically decide the host’s instruction hierarchy or secure every tool implementation.

Use the executable notes dispatcher to inspect request metadata, tools/list, tools/call, resources/read and prompts/get. Its document allowlist and fake scope demonstrate application checks. It implements neither a general JSON Schema validator nor production token verification, transport or OAuth.

Measure the complete host workflow: discovery overhead, description tokens, selection quality, invocation latency and faithful use of returned evidence. Faster RPCs cannot compensate for selecting the wrong tool or supplying irrelevant output to the model.

B_{descriptions}=N\bar t,\quad B_{selected}=k\bar t,\quad Saved=(N-k)\bar t

N tools each averaging t̄ description tokens consume N t̄ tokens if all are included. Selecting k reduces that term under the toy equal-size assumption. This excludes schemas with variable size, host overhead, outputs and selection errors.

[Primary reference: Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)

### Explain it back

Defend a test plan for a real notes server beyond the deterministic lab.

Worked reasoning: Test selected-revision interoperability, input validation, principal/resource scopes, transport framing, result/error handling, cancellation, secret handling and actual host use of returned evidence.

## Written technical defense

### 1. Trace the modern and legacy flows — 10 marks

Show the current discovery/list/call/result path and the older initialize exchange in separate diagrams. Explain required metadata, capability negotiation and what authenticates the caller.

Rubric: 3 marks contract/schema accuracy; 3 marks trace or derivation; 2 marks failure/security analysis; 2 marks source evidence and limits.

### 2. Implement and attack a bounded notes interface — 10 marks

Specify tool, resource and prompt contracts. Design negative tests for scope denial, malformed arguments, output injection and framing errors. State the toy validator’s limits.

Rubric: 3 marks contract/schema accuracy; 3 marks trace or derivation; 2 marks failure/security analysis; 2 marks source evidence and limits.

### 3. Evaluate task support and context cost — 10 marks

Explain current MCP Tasks as an optional extension, contrast application state with request statelessness and calculate description-token savings with a selection-quality evaluation.

Rubric: 3 marks contract/schema accuracy; 3 marks trace or derivation; 2 marks failure/security analysis; 2 marks source evidence and limits.
