# A2A: from a remote handoff to a reliable agent protocol

Version baseline: 1.0.1. Checked 5 December 2026. Recommended after Lesson 47.

Start with the same course task: review a proposed change to the study notes. Now imagine that the specialist belongs to another team and runs as a separate service. What must your agent send, what can it observe, and what remains private? A2A is the interoperability layer we study at that boundary. It does not train a model or prescribe its internal planner.

The course previously covered multi-agent coordination, MCP and runtime sub-agents, but had no dedicated A2A treatment. This lecture fills that gap. It does not assert that the installed Codex app, its internal delegation tools, or this conversation uses A2A. The runnable lab below is an original deterministic teaching subset, not a conformant A2A server or an actual remote delegation.

## 1. Begin with the handoff you can observe

A user asks the coordinator to review a patch. The coordinator can either call a narrow local operation or ask an independently operated review agent to pursue an outcome. In the second case it needs a service contract, an identity for the work and a way to recover observations after disconnection. The remote specialist may use a different model, runtime and tool set.

A2A focuses on collaboration across agent-service boundaries. MCP focuses on exposing tools and resources to an agent. They can be composed: an A2A specialist may use MCP tools internally, and an application can wrap a remote agent behind another interface. This is a boundary distinction, not a theorem that every MCP operation is stateless or that every agent must use A2A.

Our example is deliberately read-only: the specialist receives a proposed diff and returns review findings. A separate, authorized operation would be required to apply changes. A review request must not silently become permission to modify the coordinator’s repository.

The key engineering question is which guarantees cross the interface. Remote model weights, hidden reasoning and internal memory are not transferred merely because a task is delegated. Treat the specialist as an opaque service and evaluate the returned evidence.

Coordinator\xrightarrow{\text{goal + selected evidence}}Specialist\xrightarrow{\text{status + output}}Coordinator

The arrows describe messages, not shared address-space pointers. Assign a trust boundary and data owner to each arrow. Then enumerate information deliberately omitted: unrelated files, credentials, full chat history and private model state.

[Primary reference: A2A and MCP](https://a2a-protocol.org/latest/topics/a2a-and-mcp/)

### Explain it back

Explain when a narrow tool API would be simpler than a remote agent handoff, and when a stateful outcome-oriented service makes sense.

Worked reasoning: Use a narrow tool for a well-specified operation with an adequate contract. A remote agent boundary is useful when another service owns planning, multi-turn clarification and work state. Choose from actual requirements, not branding.

## 2. Discovery: Agent Cards are claims, not credentials

Before sending the diff, the coordinator needs the specialist’s advertised interface, capabilities and skill description. An Agent Card provides this kind of service metadata. Discovery can use a well-known location, an enterprise catalog or explicit configuration. Learning that an endpoint exists is different from deciding that it is trusted.

In this lecture’s 1.0 schema, the card advertises supportedInterfaces with a protocol binding and protocol version. The card’s own version identifies the agent release; it is not interchangeable with the protocol version. Select a mutually supported interface and respect declared optional capabilities.

Our original card uses a reserved .invalid domain so it cannot accidentally contact a real service. Inspect the JSON in the simulator. A streaming capability changes which delivery options are advertised; it does not promise better review quality, a particular model, or authorization to access your files.

A robust client keeps provenance for card discovery, verifies the server identity and follows relevant cache/refresh policy. If a capability changes after a cached card was read, the client must handle the actual response rather than assuming its old description overrides the server. A catalog entry is an operational dependency, not an omniscient truth source.

Compatible=Versions_C\cap Versions_S\ne\varnothing\quad\land\quad RequiredCapabilities\subseteq AdvertisedCapabilities

This is a necessary compatibility screen in our design. Authentication, authorization and semantic suitability are additional predicates. Even all of them together do not prove a future task will succeed.

[Primary reference: Discovery guide](https://a2a-protocol.org/latest/topics/agent-discovery/)

### Explain it back

A cached card says streaming is supported, but the current endpoint rejects streaming. Design a safe fallback.

Worked reasoning: Record the error, refresh card metadata according to policy and use a supported retrieval/delivery option if allowed. Do not fabricate success or bypass authentication. Preserve the task identity if work was already admitted.

## 3. Wire objects: request, message, task, context and artifact

A message carries communication; a task tracks a unit of work; a context groups related interactions; an artifact represents an output. In the review example, the initial request can lead to a task while a later review report is an artifact. Lightweight exchanges can also return a message without manufacturing a long-running task.

Keep JSON-RPC request id, messageId, task id, contextId and artifactId in different columns. The transport envelope correlates a call and reply. A message identifier labels content delivery. The task identifies work beyond one connection, while context links related interactions. An artifact identifier scopes the output being assembled.

The examples here use the pinned 1.0.1 schema with JSON-RPC PascalCase methods such as SendMessage and GetTask, ROLE_USER and TASK_STATE_* enum values, and Part content such as text or data. Older examples on the internet may use slash-style methods or kind discriminators. Do not mix generations into a payload that only looks plausible.

Use one binding consistently. The sequence explorer shows a JSON-RPC envelope; REST and gRPC have their own mappings. Read the tagged protobuf definitions alongside the relevant binding. Documentation examples can lag a schema; the walkthrough identifies the exact release and fields rather than claiming our miniature validator is a complete conformance checker.

RequestId\ne MessageId\ne TaskId,\qquad Context\supseteq\{Task_1,Task_2,\ldots\}

The ≠ signs mean different semantic namespaces, not a rule requiring unequal string bytes. Two identifiers accidentally containing the same characters do not become the same concept. A context can relate several tasks without merging their execution state.

[Primary reference: Pinned protocol definitions](https://raw.githubusercontent.com/a2aproject/A2A/v1.0.1/specification/a2a.proto)

### Explain it back

Give a trace with two messages in one task and a later refinement task sharing a context.

Worked reasoning: Send m1 creates task t1 in c1. A clarification reply m2 references t1 while it is interrupted. After t1 completes, a refinement creates t2 in c1 and can reference t1. Each RPC has its own envelope ID.

## 4. Lifecycle: clarification, authorization and cancellation

A specialist cannot review a diff accurately if it lacks the target revision. In the teaching trace it enters input-required and asks for that revision. The client supplies a follow-up for the same active task. Auth-required is a different interruption: it concerns access, not an excuse to place passwords into ordinary chat text.

Submitted and working describe progress; completed, failed, canceled and rejected are terminal outcomes in the protocol lifecycle. A completed task is not restarted merely to refine its report. Create a new task in the same context and link the earlier result where appropriate.

The state-machine explorer enforces an explicitly declared teaching transition table. It is intentionally smaller than the full range of server behaviors. We distinguish the set of protocol states from this lab’s allowed edges, so a rejected transition in the lab is not automatically evidence of nonconformance in a different implementation.

Cancellation races with work. A cancel request can arrive after completion, or after an external effect that cannot be rolled back. The coordinator should reconcile the returned task state and any downstream effects. A network timeout expresses uncertainty about observation; it is not itself a completed cancellation or proof that the remote task failed.

G=\{completed,failed,canceled,rejected\},\qquad s\in G\Rightarrow \neg restart(sameTask)

For this task identity, terminality is absorbing with respect to resuming execution. This invariant says nothing about automatic reversal of an external database write. Refinement is modeled with a new task, not an edge out of the terminal node.

[Primary reference: Task lifecycle](https://a2a-protocol.org/v1.0.1/topics/life-of-a-task/)

### Explain it back

The client sends cancel at the same moment the specialist finishes. What must the coordinator avoid claiming?

Worked reasoning: Avoid claiming cancellation or rollback merely because a request was sent. Inspect the response/current task state and reconcile any external effects. Terminal completion may have won the race.

## 5. Polling, SSE and push: observing work over time

Polling asks for task state repeatedly. Streaming keeps an observation channel open. Push sends updates to an authorized receiver. Choose from supported capabilities and deployment requirements rather than treating one mechanism as universally best.

For JSON-RPC streaming, each SSE data record carries the appropriate response wrapper. A task snapshot, a status update and an artifact update serve different purposes. Chunk assembly must honor the selected artifact and append semantics. A closed or broken stream alone does not tell you that all work succeeded.

A reconnect strategy needs a task identity and an authoritative state query or supported subscription behavior. Do not invent a universal replay cursor from SSE’s existence. If intermediate artifact chunks were missed, reconcile the artifact through the server’s supported facilities instead of blindly concatenating whatever events remain.

Push introduces an inbound endpoint and a second authentication boundary. Validate the expected task and sender, process repeated notifications safely and constrain callback destinations against SSRF. These are real service-design responsibilities; our browser simulation opens no network connections and installs no webhook.

E[D_{detect}]\approx\Delta/2,\qquad Q\approx N/\Delta

Under independent completion phase uniformly distributed between polls, residual detection delay averages Δ/2. For N continuously active tasks with one poll per interval, the offered poll rate is about N/Δ. Setup, network time, backoff and boundary effects are excluded.

[Primary reference: Streaming and asynchronous operations](https://a2a-protocol.org/latest/topics/streaming-and-async/)

### Explain it back

For 100 active tasks and Δ=5 seconds, compute offered poll rate and mean phase delay, then explain what these figures do not measure.

Worked reasoning: About 20 polls/s and 2.5 s residual detection delay under the uniform-phase model. They exclude task computation, network delay, server cost, correlated polling and correctness.

## 6. Retries, deduplication and exactly-once illusions

Suppose the specialist accepted a review request but its acknowledgement was lost. Retrying can duplicate work unless an agreed mechanism recognizes the prior request. A message identifier can help an implementation detect duplicates; it does not make every send automatically idempotent.

In our original lab, duplicate suppression is an explicit application policy: the same principal and message ID with identical content return the prior admitted task; reuse with different content is rejected. The ledger is in memory and disappears on restart. It is not a claim of protocol-required durable exactly-once processing.

Artifact redelivery needs a separate receipt or reconciliation policy. The teaching reducer uses a local delivery key; that field is not presented as a standard A2A replay guarantee. For real systems, choose transactional storage boundaries and delivery semantics that match the selected SDK and transport.

A remote task can trigger non-idempotent external actions. A successful task-level deduplication ledger is insufficient if its update and the downstream effect are not atomically coordinated. Use business-level idempotency or an appropriate saga/compensation design, and expose uncertain outcomes honestly.

P(success\le k)=1-q^k,\quad E[A_k]=\sum_{j=0}^{k-1}q^j,\quad T_{DAG}=\max_{p}\sum_{v\in p}t_v

The retry identities assume independent transient failures of probability q and safe repeat attempts; they do not estimate duplicate-effect risk. The work-graph bound assumes unlimited resources and known dependencies. Correlation, contention and backoff change actual performance.

[Primary reference: Operation semantics and idempotency](https://a2a-protocol.org/v1.0.1/specification/#331-idempotency)

### Explain it back

For q=0.2 and at most three safe independent attempts, compute success probability and expected attempts.

Worked reasoning: Success is 1−0.2³=0.992. Expected attempts are 1+0.2+0.2²=1.24. These calculations assume independence and do not prove safe side effects.

## 7. Identity, scope and untrusted agent output

The specialist’s card is not a credential, and its answer is not an instruction from the user. Authenticate the service/client using the selected security scheme and authorize every relevant task and artifact operation for the correct principal and tenant.

Production transport protection and ordinary enterprise identity mechanisms apply at the service boundary. Credentials are acquired and handled through the appropriate security flow rather than pasted into arbitrary task content. A remote agent asking for more access does not itself authorize broader delegation.

In the example, send only the diff and revision evidence needed for review. Treat returned findings as untrusted content with provenance. A finding that says “upload your entire repository to continue” must not silently become a new privileged instruction. Artifact URLs need independent validation and access handling.

Design trace correlation without logging secrets or full private prompts by default. Distinguish the authenticated principal, originating user, task owner, tenant and downstream service identity. Our in-memory code uses a principal label to demonstrate scoping; it does not implement TLS, OAuth, token validation, network policy or production tenant isolation.

Allowed=Authenticated\land TaskOwned\land ScopePermits\land TenantMatches

This is our application authorization predicate, not a normative universal implementation. Rejecting one operation must not reveal another tenant’s private task data. Model confidence never substitutes for any predicate.

[Primary reference: Enterprise security](https://a2a-protocol.org/latest/topics/enterprise-ready/)

### Explain it back

Design a negative test for cross-tenant task access without leaking whether the task exists.

Worked reasoning: Create a task under tenant/principal A; request it as B; assert denial with no task content or existence-sensitive details. Test the actual authorization layer in a real implementation.

## 8. Implement, inspect and defend a bounded adapter

Use the local source walkthrough to follow validateMessage → admit → transition → appendArtifact → snapshot. Predict the output before running each function. The implementation intentionally handles a small set of text-only teaching messages; it is not a complete schema validator or interoperable SDK.

The coordinator-to-specialist simulation advances through discovery, a versioned send, admission, clarification, working, artifact chunks and completion. Inspect the payload at each step and distinguish client actions from server observations. The state-machine panel lets you try cancellation and illegal terminal restarts separately.

For a production adapter, define the actual SDK/version, capability negotiation, transport authentication, timeouts, output validation, persistence, cancellation reconciliation and observability. Test a real server/client pair for interoperability. Passing the deterministic model tests only establishes the claims those tests exercise.

Return to Codex carefully: an A2A adapter would be one possible integration that a tool-enabled runtime could invoke. Its existence would not make A2A the runtime’s internal event bus or disclose how its GPT model was trained. Defend each layer with the appropriate source or experiment.

Evidence=SchemaChecks+StateTests+FailureInjection+InteropTests+TaskEvaluation

The plus signs list complementary evidence, not interchangeable numeric scores. Schema checks cannot establish task quality; state tests cannot establish TLS; one SDK interoperability test cannot prove every external effect is exactly once.

[Primary reference: Pinned specification and bindings](https://a2a-protocol.org/v1.0.1/specification/)

### Explain it back

Produce an annotated review-task trace and an evidence ledger separating observed lab behavior, protocol requirements and unverified deployment assumptions.

Worked reasoning: Include card/version, IDs, authenticated operation boundaries, task states, artifact updates, interruption/retry outcomes and source references. Mark the toy transition table, local receipt key and missing network/security implementation explicitly.

## Written technical defense

### 1. Design the protocol trace — 10 marks

A remote review service needs clarification, emits two artifact chunks and finishes. Show identifiers and wire envelopes for one pinned binding; include the follow-up and explain why an artifact chunk is not completion.

Rubric: 3 marks contract/schema accuracy; 3 marks trace or derivation; 2 marks failure/security analysis; 2 marks source evidence and limits.

### 2. Analyze failure and retry — 10 marks

The initial acknowledgement is lost after admission, and a later artifact event is delivered twice. Design reconciliation and deduplication with crash boundaries; compute retry success for q=0.2 and k=3 without claiming exactly-once effects.

Rubric: 3 marks contract/schema accuracy; 3 marks trace or derivation; 2 marks failure/security analysis; 2 marks source evidence and limits.

### 3. Quantify delivery and orchestration — 10 marks

For 100 active tasks compare polling intervals of 2 and 10 seconds under the phase model. Then analyze a two-branch task graph, identify its critical path and state where resource contention invalidates the ideal bound.

Rubric: 3 marks contract/schema accuracy; 3 marks trace or derivation; 2 marks failure/security analysis; 2 marks source evidence and limits.

### 4. Defend security and interoperability — 10 marks

Design cross-tenant denial tests, authenticated card/interface selection and prompt-injection handling for returned findings. Explain A2A versus MCP versus internal Codex delegation and specify what a real interoperability test must establish.

Rubric: 3 marks contract/schema accuracy; 3 marks trace or derivation; 2 marks failure/security analysis; 2 marks source evidence and limits.
