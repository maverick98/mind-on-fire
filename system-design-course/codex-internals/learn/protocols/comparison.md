# MCP vs A2A: one workflow, two boundaries, a composed system

Version baseline: MCP 2026-07-28 / A2A 1.0.1. Checked 5 December 2026. Recommended after Lesson 47.

Keep the task fixed: read study notes, ask an independent specialist to review a proposed change, and return verified findings. Compare contracts and trust boundaries, not acronyms or the number of agents drawn in a diagram.

Study the MCP and A2A lectures first. This workshop compares their pinned interfaces and a hypothetical composition. It does not claim that either protocol is required for every task or that this Codex session uses the composed architecture.

## 1. Decide which contract the boundary needs

MCP gives a host standard primitives for capabilities and context. A2A gives independently operated agent services a collaboration interface centered on communication and observable work. Both can cross process or network boundaries and both can wrap complex implementations. “Local versus remote” is not the defining distinction.

For the notes task, retrieving a known document is naturally a narrow operation. Asking another team’s specialist to review an outcome may need clarification and a durable work identity. Those requirements suggest a boundary choice; they do not prove that one protocol is mathematically necessary. An ordinary API can also satisfy a deliberately narrower contract.

Use the architecture switcher to compare MCP-only, A2A-only and a composed path. The drawings are teaching designs. Count who owns planning, credentials, task state, evidence selection and final acceptance. Fewer boxes are not automatically simpler if hidden state has merely moved into an undocumented tool.

Choice=f(contract,ownership,interop,security,operations)

Choose the integration by requirements. Do not make latency, cost or intelligence claims from protocol names alone.

[Primary reference: Boundary comparison](https://a2a-protocol.org/latest/topics/a2a-and-mcp/)

### Explain it back

Give a case where using A2A for a simple calculator would add unnecessary work.

Worked reasoning: If all that is required is deterministic add(a,b), introducing discovery, task management and remote lifecycle policy may add operational cost without useful semantics. A tool or simple function can suffice.

## 2. Compare lifecycle and schema without false absolutes

The MCP lecture uses current per-request metadata and lists tools/resources/prompts. The A2A lecture uses Agent Cards, messages, contexts, tasks and artifacts. Their JSON-RPC method names and result schemas are different. JSON-RPC is shared infrastructure, not wire compatibility.

Do not claim “MCP cannot do asynchronous work.” Its optional Tasks extension provides durable handles and interaction patterns when supported. Conversely, A2A can return a lightweight message without a long-running task. Compare the concrete negotiated feature set on both sides.

A bridge must translate semantics, not merely rename fields. Map identity and authorization, preserve provenance, handle interrupted work and error classes, and define how remote artifacts become host-visible evidence. Unsupported features require explicit fallback or rejection.

Compatible_{JSON}\not\Rightarrow Compatible_{semantics}

Two valid JSON objects can disagree on every important contract. Show a mapping for each identifier, result type, error and cancellation outcome before declaring a bridge correct.

[Primary reference: Current MCP task capabilities](https://modelcontextprotocol.io/extensions/tasks/overview)

### Explain it back

Why is mapping MCP resultType:task to an A2A status string insufficient?

Worked reasoning: A handle/result discriminator is not the same as a task lifecycle status. The bridge must preserve task identity, polling/result retrieval, interruption, errors, authorization and cancellation semantics.

## 3. Compose them and measure the complete path

A composed design can use MCP to obtain the approved notes, A2A to delegate a review, and MCP tools inside the specialist. The coordinator keeps responsibility for what is shared and whether the final result meets the user’s request. The specialist’s authorization is not inherited magically from the coordinator’s access.

Model latency and tool latency separately. The specialist may run its own inference and multiple tools. Adding an A2A handoff can add network, queue and recovery costs while providing useful ownership and interoperability. It is not an inference-speed optimization by itself.

For an ideal dependency graph, elapsed time is bounded by its critical path. Under independent stage-success assumptions, serial success probabilities multiply. Real failure correlation and retries require richer analysis. The simulator computes declared examples, not performance claims about either protocol.

T_{path}=T_{read}+T_{handoff}+T_{review}+T_{accept},\quad P_{serial}=\prod_i p_i

Sum only sequential stages. Multiply success probabilities only under the stated conditional/independence model. Contract overhead and semantic benefit must both appear in the evaluation.

[Primary reference: Agent collaboration concepts](https://a2a-protocol.org/v1.0.1/topics/key-concepts/)

### Explain it back

Propose one experiment comparing a narrow MCP review tool with an A2A specialist on the same task set.

Worked reasoning: Hold cases, evidence and acceptance rubric fixed. Measure completion quality, latency distribution, cost, clarification success and recovery under disconnects. Explain ownership and implementation differences rather than attributing every effect to the acronym.

## 4. Defend the choice through security and failures

Test the composed design against a stale card, unsupported revision, denied document, lost acknowledgement, duplicated artifact, interrupted review and hostile returned text. A successful happy-path demo leaves these boundaries untested.

Neither protocol makes retrieved text trustworthy or grants access to another team’s credentials. Verify each authenticated operation and data disclosure. A task ID, resource URI and schema are identifiers/descriptions, not authority.

Finish with a written architecture decision. State what is gained by each interface, what could be simplified, which standards versions were tested, and what the deterministic course lab cannot establish. The goal is a defensible design, not declaring a universal winner.

AuthorizedEndToEnd\ne AuthorizedAtOneHop

A chain of services introduces distinct principals, scopes and audiences. Validate each hop; do not assume transitive permission from the first successful operation.

[Primary reference: MCP authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)

### Explain it back

Write a concise architecture decision selecting MCP, A2A or both, with one rejected alternative and an evidence plan.

Worked reasoning: State the required boundary and ownership; choose versioned interfaces and supported capabilities; give tradeoffs and negative tests; separate measured results from hypotheses and unverified infrastructure assumptions.

## 5. Critique your supplied notes, diagrams and case studies

Your 20-page illustrated note set by Rahul Yadav is useful for planning, coordination, testing and observability. Its custom task_request and sender/receiver examples are conceptual application messages, not automatically the pinned A2A 1.0.1 schema. Reconstruct one example using the lecture’s versioned envelope and explain which original fields have no direct standard equivalent.

The comparison infographic motivates N×M custom integrations versus N+M standard-facing adapters. This is a useful implementation-count model, not a claim that pairwise runtime connections, per-pair authorization or compatibility tests disappear. Unequal adapter costs and governance overhead can change the break-even point.

The saved How Agents Talk article supports discussion of independent specialists and layered tool access. The longer banking article supplies business scenarios about identity, authority and shared vocabulary; its forecasts and sector-specific claims are not protocol requirements. Keep the exercise synthetic and distinguish a payment proposal from financial execution. No banking system or payment action is part of this lab.

Use the resource hub to read the note pages in their printed order, which differs from filename order. The diagrams are annotated with version and evidence cautions. Animated sources were sampled at first/middle/final frames; the longer saved article was sampled rather than independently verified end to end.

C_{custom}=NM c_a,\qquad C_{standard}=N c_h+M c_s+NM c_p+c_g

cₐ is per-custom-adapter cost, cₕ and cₛ are host/server adapter costs, cₚ is residual per-pair policy/testing cost and c_g governance cost. The model demonstrates that standardization can reduce duplicated work without making integration free.

[Primary reference: Protocol architecture as a contract boundary](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture)

### Explain it back

Rewrite one custom message from the notes as a version-consistent teaching exchange, and critique the integration-cost claim without discarding its useful intuition.

Worked reasoning: Map task input into a Message inside a selected binding’s SendMessage request; keep transport ID, messageId, taskId and contextId distinct. Explain unsupported/custom fields. State that N+M counts standard-facing implementations under simplifying assumptions while pairwise policy, operations and tests remain.

## Written technical defense

### 1. Architecture decision and trace — 10 marks

Design the full notes→remote review→accepted findings flow. Explain which boundaries use MCP, A2A or ordinary APIs and defend that choice using the same task requirements.

Rubric: 3 marks contract/schema accuracy; 3 marks trace or derivation; 2 marks failure/security analysis; 2 marks source evidence and limits.

### 2. Failure and security review — 10 marks

Specify a bridge’s identifier/error/lifecycle mapping and test lost replies, duplicate chunks, tenant denial and output injection. Quantify one latency or reliability model with assumptions.

Rubric: 3 marks contract/schema accuracy; 3 marks trace or derivation; 2 marks failure/security analysis; 2 marks source evidence and limits.
