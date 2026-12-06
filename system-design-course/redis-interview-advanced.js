redisInterviewSkills.push(
  interviewSkill("pubsub", "Pub/Sub and live fan-out", 6, 1, "redis-pubsub", "d:11", [
    interviewQuestion("The publication happened while you were offline",
      "A gateway subscribes after progress 103 was published. The client had last applied 102. How does the gateway recover 103?",
      "Read retained history from another store. The Pub/Sub channel has no replay cursor.",
      "Resubscribe with an argument of 102.", "SUBSCRIBE selects channels, not historical positions.",
      "Ask Redis to resend the publish count.", "The count cannot restore the payload or a recipient’s processing status.",
      "Redis Pub/Sub distributes live messages to current subscribers. A disconnected subscriber misses them.",
      "If the UI needs only current progress, fetch a versioned snapshot. If every transition matters, retain a history."),
    interviewQuestion("A publish count of five proves very little",
      "PUBLISH returns five. The publisher proposes acknowledging a payment because five services have processed the update. What evidence is missing?",
      "A durable acknowledgment from the service that owns the payment effect. The count does not prove processing.",
      "Nothing. PUBLISH increments the count after handlers finish.", "Redis does not wait for business callbacks from recipients.",
      "Only the number of database replicas.", "Database replication does not reveal whether these Redis subscribers processed the notification.",
      "Delivery and application effects occur at different boundaries. A live hint should never substitute for the authoritative outcome.",
      "Read the durable payment state or an explicit processing acknowledgment. Allow the UI to show pending when proof is unavailable."),
    interviewQuestion("One publish and two callbacks",
      "A client subscribes to both a specific channel and a pattern that matches it. After one PUBLISH, it receives two callbacks. What explains this?",
      "Both subscriptions matched. Application effects need to tolerate multiple deliveries through different matches.",
      "Redis must have persisted and replayed the publication.", "Overlapping live subscriptions can match one publication independently.",
      "Redis Pub/Sub always deduplicates across all subscription patterns.", "There is no automatic coalescing of exact and pattern subscription matches.",
      "At-most-once semantics for each delivery path do not imply one callback when the client subscribes by more than one matching selector.",
      "Use nonoverlapping subscriptions where appropriate, or treat messages as idempotent, versioned signals.")
  ]),
  interviewSkill("streams", "Streams, pending work, and recovery", 7, 2, "redis-xautoclaim", "2:4", [
    interviewQuestion("Acknowledgment leaves the entry in the stream",
      "Worker W receives entry 25-0, processes it and calls XACK. A separate history reader asks for retained entries. Can it still see 25-0?",
      "Yes. XACK removes the group’s pending record; retention and deletion control the stream entry.",
      "No. XACK deletes the value from every group and history reader.", "Acknowledgment addresses one group’s delivery record.",
      "Only if it reads from a replica.", "The retained stream entry remains in the same primary history under the stated conditions.",
      "A work acknowledgment and replayable history have independent lifetimes.",
      "Use XRANGE to verify retained data and XPENDING to inspect outstanding work. Size retention for all replay clients.",
      { section: 1, source: "redis-streams" }),
    interviewQuestion("A claimed entry still has two active workers",
      "Alice sends a provider request and stalls. Bob claims her pending entry with XAUTOCLAIM. Alice later resumes. What prevents duplicate payment effects?",
      "A provider idempotency key or authoritative sink guard. Claiming changes group ownership but cannot stop Alice’s external work.",
      "XAUTOCLAIM cancels Alice’s HTTP requests.", "Redis cannot cancel another process’s work on a separate system.",
      "Calling XACK before sending the provider request gives exactly once.", "The worker can die after ack but before issuing the side effect, losing the operation.",
      "Group pending ownership is not an external execution lease. Crash and delay can look the same to the claimant.",
      "Set the idle threshold based on observed task duration. Trace an ambiguous provider response and reconcile using the same business ID."),
    interviewQuestion("The pending reference outlives the payload",
      "A slow group still has an entry pending. A trim policy removes its stream payload without preserving that entry. Can a rescue worker reconstruct the command using XPENDING alone?",
      "No. It has delivery metadata, not a copy of the deleted payload.",
      "Yes. XPENDING returns the complete original fields.", "Pending metadata tracks delivery and ownership rather than keeping an independent payload archive.",
      "Yes. XAUTOCLAIM restores trimmed records from previous group offsets.", "Claiming changes ownership of existing pending deliveries. It cannot regenerate missing fields.",
      "Unacknowledged work and stream retention can expire independently, depending on the trimming policy.",
      "Set retention to cover outage and retry horizons, choose a suitable group-aware trim policy when available, and use an authoritative recovery source.")
  ]),
  interviewSkill("operations", "Memory, latency, and production operations", 8, 2, "redis-latency", "s:6", [
    interviewQuestion("Little SLOWLOG activity, poor p99",
      "Redis SLOWLOG shows few slow commands, but customer p99 rose after a deployment. What should you measure first?",
      "Break down end-to-end latency into client pool wait, network and server command time, and examine response sizes.",
      "Assume the measured customer p99 is wrong.", "SLOWLOG captures command execution rather than the full round trip.",
      "Increase the SLOWLOG threshold to restore performance.", "The log threshold affects visibility, not the latency itself.",
      "A client can queue or spend time transferring a large result even when server command execution is short.",
      "Instrument queue age and connection-pool wait, measure network RTT, and compare tail latency by command and response size."),
    interviewQuestion("Memory risk persists below maxmemory",
      "An active Redis instance stays under its configured maxmemory while the process hits the operating-system memory limit during AOF rewrite. What was omitted?",
      "Physical headroom for allocator fragmentation, buffers and copy-on-write during background persistence.",
      "Only a larger client command timeout.", "Timeout tolerance does not address physical memory pressure.",
      "A promise that maxmemory caps every byte of resident memory.", "The eviction limit is not a hard cap on process RSS and temporary memory.",
      "Redis memory accounting and host memory consumption differ. Changes while a persistence child exists can increase copy-on-write cost.",
      "Measure RSS and peak persistence memory under representative writes. Keep reserve and use separate workloads where eviction policies differ.",
      { section: 1, source: "redis-persistence" }),
    interviewQuestion("Cache traffic silently evicts workflow data",
      "A cache and a Redis Streams workflow share one instance under an allkeys eviction policy. Cache load rises and a worker can no longer find its stream. What is the architecture flaw?",
      "The workloads share an eviction and resource boundary. Separate the cache from the workflow or rework its durability and capacity guarantees.",
      "Only the workflow consumer group name is wrong.", "A valid group name cannot restore an evicted stream key.",
      "More cache TTL jitter alone makes workflow data durable.", "Jitter can reduce synchronized expiry and does not exclude the stream from allkeys eviction.",
      "A cache expects arbitrary misses. A resumable workflow needs retained state and a recovery contract.",
      "Separate instances or adopt an explicit non-evictable authoritative store. Monitor eviction and test memory-pressure recovery.",
      { section: 1, source: "redis-eviction" })
  ]),
  interviewSkill("architecture", "Architecture and practical fit", 9, 2, "redis-streams", "1:12", [
    interviewQuestion("One progress bar and one auditor",
      "Browsers can skip progress from 60% to 80%, but auditors must inspect every transition. What design serves both use cases?",
      "Use a versioned latest-state view for browsers and a separately retained history for audits.",
      "Use Pub/Sub for both and turn on AOF to retain the channels.", "AOF persistence does not turn Pub/Sub into a replayable event history.",
      "Use the browser’s latest state as the archive.", "A snapshot overwrites prior transitions and cannot satisfy the audit requirement.",
      "A current-state guarantee and a full-history guarantee have different storage and replay needs.",
      "Choose a per-job retained stream or a durable Kafka-backed replay view after testing required retention, ordering and operational costs."),
    interviewQuestion("Five gateways, one workers group",
      "Five SSE gateways share one Redis Streams consumer group. Each browser for job 42 may connect to any gateway. The team expects every gateway to receive every progress event. What broke?",
      "Consumer groups divide new work. Use per-job retained reads, independent subscriptions, or an explicit fan-out and routing layer.",
      "The group broadcasts only once every gateway is caught up.", "The group distributes entries; there is no readiness point after which it broadcasts.",
      "XACK from the fastest gateway causes Redis to send the event to the others.", "Acknowledgment updates group pending state rather than requesting re-delivery to peers.",
      "A work group owns shared progress. Independent browser connections need independently recoverable positions.",
      "Start with a versioned job revision and authorize every replay. Test wrong-gateway placement, failover and events produced during catch-up."),
    interviewQuestion("Preserve an invariant during failover",
      "A customer must never pay twice. The design uses SET NX with a short TTL in one Redis primary as the only dedupe record. A primary failure and a long retry can overlap. What is the safer boundary?",
      "Persist the operation identity with the authoritative payment intent and use the provider’s idempotency or reconciliation contract.",
      "Increase the Redis TTL and assume all acknowledged keys survive failover.", "A longer TTL does not close asynchronous replication’s acknowledged-write window.",
      "Use a Redis Pub/Sub confirmation instead of a recorded intent.", "Transient confirmation cannot settle a lost response or an absent dedupe key.",
      "A cache or lease can reduce duplicate attempts while the durable business invariant belongs to the payment authority.",
      "State how the application handles an unknown result, late callback, and rediscovery after the cache state disappears.")
  ])
);

const redisDesignInterviews = [
  {
    id: "cache-storm",
    title: "Prevent cache loss from taking down the database",
    prompt: "Twelve thousand reads/s usually hit Redis at 95%. The database can serve 600/s and one popular key expires during a failed Redis deployment. Find the architecture flaw, show the math, and design a degradation and recovery plan.",
    skills: ["cache", "keys", "operations"],
    rubric: [
      "Compute expected origin load at 95% hits and after total cache loss. Discuss skew and in-flight fills rather than relying on the average.",
      "Specify coalescing, bounded origin concurrency and a safe stale-data policy. Explain how versioned fills address invalidation races.",
      "Name a correctness-sensitive read that cannot be served stale. Measure origin saturation, tail latency, and safe cache warmup."
    ]
  },
  {
    id: "lock-invariant",
    title: "Review a Redis lock used for scarce inventory",
    prompt: "A lease guards the last seat and the database accepts unconditional writes. A worker can pause for a minute, while the lease lasts ten seconds. Explain the violation and propose a design you can defend.",
    skills: ["atomicity", "failover", "architecture"],
    rubric: [
      "Draw the stale-holder timeline and locate the authoritative seat invariant. A safe unlock alone does not fence the stale write.",
      "Use a database conditional update, fencing check, or equivalent serialized ownership decision. Discuss retry identity and uncertain outcomes.",
      "Explain where Redis can still help with admission or latency, and test delayed writes and primary failover."
    ]
  },
  {
    id: "failover-state",
    title: "Restore a workflow that lost acknowledged updates",
    prompt: "A Redis primary lost its storage, and Sentinel promoted an asynchronous replica. Some callers already saw OK. The team claims that AOF, WAIT, and replication together prove zero data loss. What evidence and redesign do you require?",
    skills: ["failover", "operations", "streams"],
    rubric: [
      "Separate local persistence, replication acknowledgment, eligible promotion, backup restoration and actual RPO.",
      "Design a recovery timeline using the authoritative source or explicitly accept lost updates. Handle ambiguous retries with durable operation identities.",
      "Demand restoration and failure drills in independent failure domains. Size persistence headroom under write load and report RTO and reconciliation lag."
    ]
  },
  {
    id: "leaderboard",
    title: "Reshard a leaderboard without promising impossible capacity",
    prompt: "One sorted set generates most Cluster write load. The product wants a fresh top 100 and exact global rank for every player. Compare adding shards, splitting the structure, and changing the freshness contract.",
    skills: ["cluster", "keys", "operations"],
    rubric: [
      "Show why one key stays on one shard and why moving its slot does not divide the load. Discuss per-key versus per-shard skew.",
      "Derive an exact top-100 merge from local top-100 sets under a shared total order, and distinguish it from exact global rank.",
      "Propose new placement and rollout, define rank and freshness behavior during migration, and measure traffic, reshard redirects and rollback."
    ]
  },
  {
    id: "pending",
    title: "Recover a Streams worker without repeating external effects",
    prompt: "A worker sends to an external system and dies before XACK. Another consumer claims the entry. Meanwhile, stream trimming and an outage have removed older entries. Design safe worker recovery and replay.",
    skills: ["streams", "atomicity", "failover"],
    rubric: [
      "Trace delivery, effect, acknowledgment, pending ownership and claim. Explain which operations may run twice.",
      "Define a provider key or authoritative dedupe transaction and how to handle an unknown outcome.",
      "Reconcile pending work against actual retained payload, choose retention and idle budgets and drill a group outage beyond retention."
    ]
  },
  {
    id: "sse",
    title: "Reconnect a browser after SSE gateway C dies",
    prompt: "C sent progress 102, then died. While the browser was offline, 103 and 104 were produced. Compare Redis Pub/Sub alone, a versioned snapshot, and a retained stream. Decide which is suitable for progress and which meets an audit requirement.",
    skills: ["pubsub", "streams", "architecture"],
    rubric: [
      "State what the browser’s last event ID proves and what each storage option can recover. Include authorized per-job cursor validation.",
      "Design gap-free replay and tailing, define expiration and slow-client behavior, and explain why one worker group is not broadcast.",
      "Choose separate freshness and history contracts. Prove each with a gateway failure and a backing-store failure drill."
    ]
  }
];
