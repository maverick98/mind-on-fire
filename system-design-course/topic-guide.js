const topics = [
  {
    title: "Networking, HTTP, and service-to-service contracts",
    lessons: [1, 3, 12, 15, 24],
    paragraphs: [
      "A lookup at the edge starts with naming and routing. DNS maps a hostname to records that can change independently of established connections. TCP supplies an ordered byte stream with retransmission and congestion control. TLS protects traffic between its actual endpoints. HTTP/1.1 reuses connections, HTTP/2 multiplexes exchanges, and HTTP/3 uses QUIC streams so loss on one stream does not impose the same transport-wide ordering stall as TCP.",
      "An API boundary defines data shape, ownership, authentication, versioning, deadline and error behavior. HTTP resource endpoints are convenient for browser access and caching. An RPC interface such as gRPC can define typed commands and streaming calls between compatible services. A callback or webhook eventually delivers an event to a remote HTTP endpoint. Treat retries, authorization, acknowledgments and idempotency as contract details in each case.",
      "For write APIs, specify the meanings of accepted, committed, applied and visible. For list APIs, choose a stable pagination cursor, treatment of deletion and optional snapshot rules. For remote calls, propagate a decreasing deadline instead of giving each hop an independent full timeout. A caller timing out does not guarantee that downstream work stopped."
    ]
  },
  {
    title: "Storage, indexes, cache coherence, and schema evolution",
    lessons: [3, 4, 9, 17, 19, 20, 21],
    paragraphs: [
      "A log is good at append and replay, an ordered index at range access, a hash lookup at equality, an inverted index at term lookup, an object store at durable bytes, and a spatial index at finding candidates near a point. Select by workload, then state which operations need a transactional source and which can use rebuildable projections. A derived index trades write amplification and freshness for a better read path.",
      "Replication creates copies and sharding divides work or data into independent key ranges. An index can be stored inside a shard or maintained as a separately partitioned global view. If most queries miss the shard key, they fan out broadly. With hot tenants, a tenant key can preserve locality while concentrating traffic. Time buckets or subkeys spread load at the cost of aggregation and handoff.",
      "Make online changes with compatible readers before new writers. Backfill in bounded batches, compare results, then cut over reads, with a rollback point before deleting old data. A cache invalidation or stream event can lag the commit. If a read must be fresh, use primary state, a minimum version, or an explicit consistency protocol rather than assuming an update propagated."
    ]
  },
  {
    title: "Consensus, clocks, and coordination",
    lessons: [5, 8, 9, 10, 29, 34],
    paragraphs: [
      "Processes cannot reliably tell a slow peer from a failed peer using only a timeout. A timeout is a hint for recovery. In a leader-and-log consensus protocol, peers use epochs or terms and majority rules to agree on safe leadership and a committed prefix. A majority of a fixed cluster can make progress under suitable connectivity and timing. A partitioned minority cannot safely run an independent writer under the same consistency contract.",
      "Atomic broadcast, quorum reads, leader election, distributed transactions, and leases answer different questions. An intersecting set places at least one participant in both quorums, while a consensus protocol also specifies terms, eligible leaders, commit and recovery. A lease can reduce coordination while valid, but an external system may need a fencing token that increases at every acquisition to reject stale writes. CAP describes the choice during a network partition: under its formal guarantees, a service cannot provide both linearizable operations and a successful response to every request received by a nonfailed replica. Apply that choice to specific operations rather than labeling a whole architecture.",
      "Wall time is useful for reports and expiration policy but can jump or drift. Elapsed latency should use a monotonic clock. A partition sequence orders that partition, while causality across processes needs application metadata or an explicit coordination rule. When a write is unavailable during partition, make read freshness, rejection and recovery behavior explicit."
    ]
  },
  {
    title: "Transactions, atomic publication, and compensation",
    lessons: [1, 4, 13, 26, 27, 28, 30, 34],
    paragraphs: [
      "ACID describes transaction properties: atomicity commits a unit fully or rolls it back, consistency preserves declared invariants, isolation governs concurrent interactions, and durability preserves acknowledged effects under the stated failure model. Row locks and compare-and-set protect a chosen resource. Predicate invariants spanning multiple rows may need serializability or deliberate serialization. Two-phase commit asks participants to prepare before the coordinator records a common commit or abort decision. Prepared participants may wait for recovery if that decision is unreachable.",
      "Use a transactional outbox to commit an application update and its future event together, then publish from the outbox with a retry and deduplication contract. A saga defines a sequence of local transactions and business compensations. A compensation is a new action, such as issuing a refund. Anything already seen by users or external providers may remain observable before it completes.",
      "For uncertain outcomes, preserve the original command identifier, distinguish pending from failed, and reconcile against the authoritative system. Treat manual resolution as another auditable transition. Design a restore scenario in which old work is replayed, so a deduplication window cannot be shorter than any replay interval your system promises to support."
    ]
  },
  {
    title: "Asynchronous execution, batch jobs, and events",
    lessons: [6, 13, 18, 21, 30, 32, 33],
    paragraphs: [
      "A work queue assigns individual jobs to workers. A retained log can have independent consumer groups reading the same event history. Batch jobs operate on bounded inputs and can isolate a backfill. Incremental pipelines update results continuously and require progress tracking, state management, and correction rules. Use a durable job state when the client needs to inspect, retry or cancel work after the initiating connection closes.",
      "A worker lease should include owner and version or fencing semantics. On timeout another worker may acquire the job, so intermediate outputs need attempt IDs or atomic publication. For dependency graphs, schedule a downstream task only after its required input version is accessible. Re-running a completed task should resolve to the same logical result or a deliberate replacement version.",
      "Broker retry, user retry, and scheduler retry all multiply traffic. Set bounded retries with jitter, define poison-input behavior and apply limits per key or tenant. Backfills and repair jobs compete with foreground work. Measure deadline, oldest age, and lag as well as raw rate."
    ]
  },
  {
    title: "Security, privacy, and multi-tenant limits",
    lessons: [1, 3, 7, 11, 13, 15, 18, 23, 27],
    paragraphs: [
      "Authenticate the caller and authorize the resource or action separately. A tenant ID in a request or destination is a lookup hint. Compute the authorized tenant from verified identity and check it at the authoritative boundary. Apply the rule again on background jobs, live subscriptions and cached results where execution may outlast the original request.",
      "Use encrypted transport, bounded credential lifetimes and key rotation. Signed URLs and short-lived download tokens give access to defined resources and actions. Protect logs and metrics from collecting credential values, raw payment information, or unnecessary precise location data. Record access and state transitions with IDs that support auditing without exposing the protected content.",
      "Partition by workload and failure consequence as well as tenant. A shared fleet usually needs per-tenant limits, a global guard and bounded queue capacity. Include revocation, data deletion and expiry in the architecture. Backups and derived stores need a clear recovery and retention policy too."
    ]
  },
  {
    title: "Multi-region architecture, deploys, and disaster recovery",
    lessons: [2, 5, 20, 27, 28, 29, 31, 34],
    paragraphs: [
      "Active-passive deployments send writes to one primary and reserve another site for failover. Active-active deployments may route writes by home shard or accept concurrent writes with a conflict rule. If all sites must synchronously agree on each write, inter-region latency enters that path. If replication is asynchronous, capture its data-loss window and explain how you detect divergence.",
      "Count capacity after losing an availability zone or region. Traffic rerouting is insufficient when surviving dependencies cannot handle the extra database, network or queue load. Separate recovery for control-plane resources, the active data path, derived state, and external providers. Practice fencing old writers before activating a replacement site.",
      "Use canaries, error-budget gates and reversible rollout stages. Backups, snapshots, logs and restored images solve different recovery tasks. Test a restore and validate application invariants, not just boot success. An RPO states how much data loss is tolerable. An RTO states how long recovery may take."
    ]
  },
  {
    title: "Observability, load tests, and design defense",
    lessons: [1, 2, 6, 15, 31, 33, 34],
    paragraphs: [
      "Metrics summarize rates, distributions and saturation. Logs describe events with request or entity identifiers. Traces describe how time and work flow across calls. For a multi-step operation, put one command ID across attempts and a separate trace ID on each execution. Record where wall time is spent, including waiting and retries.",
      "Test idle, steady load, sudden bursts, hot keys, slow receivers, expired history, authorization revocation, partial failure and restoration. Record arrival rate and achieved throughput, tail latency, CPU, memory, egress and per-tenant skew. Increase load until the first bottleneck emerges, then repeat with a component already unavailable.",
      "In a design review, explain the user-visible behavior, size the critical path, identify an authoritative source and one invariant, sketch the happy path, then trace a timed failure. End by naming a plausible alternative, the evidence that would change your choice, and the metric that establishes success."
    ]
  }
];
