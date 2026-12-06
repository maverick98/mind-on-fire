const textbookNotebooks = [
  {
    title: "A request trace with three commit outcomes",
    columns: ["Failure point", "Durable state", "Correct retry response"],
    rows: [
      ["Validation rejects before the transaction", "No hold and no successful command result", "Reject the invalid input. A corrected command can use a new key."],
      ["Process dies halfway through the transaction", "Database recovery discards uncommitted writes", "Retry with the same key. A healthy execution can create the hold."],
      ["Commit succeeds, reply is lost", "Hold H90 and command C5’s result are both committed", "Return H90. The retry makes no second allocation."],
      ["Outbox relay dies after sending", "Hold is committed. The relay may repeat its published event.", "The consumer deduplicates by durable event ID."]
    ],
    analysis: "This table tests the choice of authority. If the result record and the hold live in different systems, either can be visible without the other. Write both under one transaction first. Only then decide which optimizations can serve responses from cache, because the cache can always be repopulated from the authoritative state."
  },
  {
    title: "Capacity review worksheet",
    columns: ["Assumption", "Calculation", "Limit to verify"],
    rows: [
      ["2.5k incoming requests/s, four service calls each", "10k calls/s offered downstream", "Parallel versus sequential deadline costs, plus retry multiplier"],
      ["14 KB mean response", "35 MB/s of payload at the edge", "Client-edge and edge-origin traffic are distinct"],
      ["94% cache hit rate", "150 origin reads/s of 2.5k", "At 75% hits, 625/s exceeds the 400/s assumed safe rate"],
      ["Six hosts across three zones, 750/s each", "3,000/s survives losing one zone", "A remaining network or data dependency may saturate first"]
    ],
    analysis: "A capacity estimate is a test plan. Change the uncertain assumptions one at a time. Reducing retry pressure and merging simultaneous fills helps an origin that is saturated by queue growth. Adding gateway replicas may help gateway CPU while worsening origin overload. Measure a dependency’s utilization and queue before adjusting caller concurrency."
  },
  {
    title: "Choose the representation by its expensive operation",
    columns: ["Query", "Representation", "Cost or failure to account for"],
    rows: [
      ["Fetch receipt by ID", "Object storage plus metadata lookup", "Publication order, checksums and authorization"],
      ["List orders by account and time", "Sorted composite index local to the account partition", "Hot accounts and snapshot semantics while paging"],
      ["Search mail with an exact word", "Inverted index plus current visibility verification", "Asynchronous updates and index version skew"],
      ["Sum revenue across a year", "Columnar or pre-aggregated analytical view", "Event completeness, late corrections and rebuild time"]
    ],
    analysis: "A second representation is useful when it removes a costly request-time join, scan or fan-out. Its requirements must cover publication, replacement, and repair. If rebuilding an index is essential for recovery, track the source retention and scan duration. A supposedly rebuildable view becomes authoritative in practice when the system cannot reconstruct it."
  },
  {
    title: "Replicas can disagree about which stage they reached",
    columns: ["Replica", "Durable position", "Applied read view", "Eligible for minimum version 91?"],
    rows: [
      ["Leader A", "91", "91", "Yes, if it holds valid read authority"],
      ["Follower B", "91", "90", "Wait, until it applies 91"],
      ["Follower C", "90", "90", "No, until it receives and applies 91"],
      ["Old leader after reassignment", "91 on local disk", "91", "Only under the allowed stale-read contract. It has no current write authority."]
    ],
    analysis: "A commit, durability at one replica, visibility to a reader, and authority after an election are distinct. A consumer can request a minimum applied revision while the replication protocol handles writer ownership. Combining all four into a single health flag conceals the behavior when A loses contact with the other nodes."
  },
  {
    title: "A lost operation response is a state, not a reason to repeat the effect",
    columns: ["Business operation", "Idempotency boundary", "Resolution when response is lost"],
    rows: [
      ["Reserve scarce inventory", "Inventory transaction plus command outcome", "Read the existing reservation under the original key"],
      ["Dispatch an outbox message", "Source event ID and consumer uniqueness", "Republish when uncertain, then make duplicate consumption harmless"],
      ["Capture a payment", "Provider’s operation contract plus internal intent", "Query, retry with the same provider key if supported, or reconcile"],
      ["Undo a captured payment", "A separately identified refund or reversal", "Track its outcome independently from the original capture"]
    ],
    analysis: "A single request ID is usually needed across repeated attempts of the same business operation. A payment capture and the refund that reverses it are different operations, so the refund needs its own stable ID. That distinction prevents a retry of the first action from accidentally selecting the outcome of the second."
  },
  {
    title: "Trace a streaming aggregate at each trigger",
    columns: ["Processing-time event", "State for window 10:00–10:01", "External result"],
    rows: [
      ["A arrives, event time 10:00:10", "Seen {A}; count 1", "No output, unless an early trigger fires"],
      ["A is replayed", "Seen {A}; count 1", "No increment"],
      ["Watermark crosses 10:01", "Still open for allowed lateness", "Publish v1 = 1"],
      ["B arrives, event time 10:00:50", "Seen {A,B}; count 2", "Publish v2 = 2 as replacement or +1 as a correction"],
      ["State expires", "Local window state can be reclaimed", "Later inputs follow the long-lateness correction policy"]
    ],
    analysis: "A watermark permits a useful decision even when arrivals are out of order. A pipeline must say whether downstream values are complete, provisional, or revised. Write versioned results or explicit deltas. Rebuilding from the same log should recreate the intended final view without applying a second financial or notification effect."
  },
  {
    title: "One reconnect, three recovery policies",
    columns: ["Stream data", "What is stored", "Recovery after a missing sequence"],
    rows: [
      ["Progress bar", "Versioned latest snapshot", "Read current state. Intermediate percentages can be skipped."],
      ["Chat or audit events", "Ordered retained history", "Replay after the last applied version, or use a declared history fallback."],
      ["Interactive document operations", "Versioned document plus operation history", "Rebuild from a snapshot and contiguous deltas or use the collaboration protocol’s merge."],
      ["Presence indicator", "Current expiring membership", "Fetch the new snapshot and discard expired presence."]
    ],
    analysis: "Treat the same WebSocket or SSE transport differently for each message class. A live connection can carry coalescible signals and durable messages, but sharing the connection does not give them the same delivery guarantee. Many production failures occur when a single queue overflow policy silently discards ordered state changes."
  },
  {
    title: "Derived representations and their sources",
    columns: ["Interface", "Authority", "Derived view", "Fallback"],
    rows: [
      ["Nearby shops", "Business location record", "Spatial cell or tree candidates", "Exact distance filtering and throttled requery"],
      ["Video player", "Published asset and manifest versions", "CDN copies of immutable segments", "Origin or lower available rendition"],
      ["Mailbox search", "Per-mailbox record and access state", "Inverted term index", "Mailbox verification if a stale hit matters"],
      ["File sync", "Committed manifest and file revision", "Local blocks and change cursor", "Versioned snapshot or explicit conflict copy"]
    ],
    analysis: "If the derived view is unavailable, the fallback can be slower, less fresh, or less complete. Define which dimension can degrade for each path. Directly scanning every document is a poor automatic fallback for large-scale search, while reading the current manifest is an appropriate recovery after a cursor expires."
  },
  {
    title: "Record an end-to-end outcome across inventory and money",
    columns: ["Time", "Inventory", "Provider", "User-visible state"],
    rows: [
      ["T0", "Room held through T3", "Capture initiated with key P1", "Awaiting payment"],
      ["T2", "Hold remains active", "Request timed out, result unknown", "Payment pending"],
      ["T3", "Hold expires and room is returned", "P1 still uncertain", "Room not confirmed"],
      ["T4", "No valid hold to confirm", "Verified capture succeeded", "Refund or rebooking under the documented policy"]
    ],
    analysis: "The provider callback settles a question about money. It does not grant the inventory authority permission to retake a room promised to another user. A compensating refund or a new allocation request keeps both histories truthful. The audit trail should reconstruct the state and decision for every step."
  },
  {
    title: "A runbook that matches the user-visible failure",
    columns: ["Symptom", "Evidence to collect", "Bounded mitigation"],
    rows: [
      ["Slower requests, throughput flat", "Queue age, downstream latency, pool saturation", "Shed lower-priority work and cap retries"],
      ["Region-specific failures", "Regional error budget, dependency and deployment history", "Shift traffic only to verified surviving capacity"],
      ["Clients miss live updates", "Connect and first-event latency, replay lag, proxy buffering", "Restore replay access and drain affected gateways in batches"],
      ["Database failover", "Committed positions, active epoch and restore health", "Fence old writer, restore authority and check the recovery window"]
    ],
    analysis: "A useful runbook specifies who acts, what measurement establishes the trigger, and what confirms the system recovered. It should also explain when to stop or revert a mitigation. A successful health check cannot establish recovery if accepted commands are still missing from the durable history."
  },
  {
    title: "Diagnose an AI regression by the boundary",
    columns: ["Change seen", "Control or measurement", "Testable hypothesis"],
    rows: [
      ["First visible output slows", "Retrieve, prefill, first token, gateway and UI timestamps", "New retrieval version increased latency or prompt length"],
      ["Answers omit facts", "Retrieval recall and judgement on matched prompts", "The relevant document was retrieved but the model ignored it"],
      ["Egress or costs rise", "Output token count, sessions, pacing and completion", "Longer responses reduced useful throughput"],
      ["Work continues after Cancel", "Cancellation timestamps and active inference state", "Disconnect never reached the worker owning the generation"]
    ],
    analysis: "Evaluate causal changes against a baseline. A new model rollout can be unfairly blamed when the system simultaneously adds retrieved context. Label experiments by model, prompt, retrieval and router versions. When two changes must deploy together, use an evaluation matrix or a canary that separates their effects."
  },
  {
    title: "Dispatch review checklist by invariant",
    columns: ["Concern", "Authoritative boundary", "Proof or drill"],
    rows: [
      ["One active driver per job", "Versioned job command transaction with fenced writer", "Race two claims and repeat after regional loss"],
      ["Resumable live updates", "Durable job log and cursor-to-snapshot contract", "Drop a gateway between revisions and reconnect elsewhere"],
      ["No silent double charge", "Stable payment intent, provider operation key and reconciliation", "Lose the capture response and duplicate the callback"],
      ["Protect rider and driver location", "Current visibility checks on live delivery", "Revoke a viewer during an active subscription"],
      ["Survive regional traffic swing", "Per-tier reserve and controlled admission", "Load test with one region already absent"]
    ],
    analysis: "This is a technical defense, so each claim must be paired with a failure model and evidence. A valid alternative can change the topology, meet the same invariants, and pay a different cost in latency, operations or storage. State which one you would revisit first under new demand or resilience requirements."
  }
];
