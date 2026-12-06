kafkaInterviewSkills.push(
  interviewSkill("streams", "Streams, joins, and event time", 8, 2, "streams", "t:4", [
    interviewQuestion("A quiet window",
      "No input arrives after a window’s end. The wall clock advances a minute. Must a stream-time-driven final result already have fired?",
      "No. Stream time advances from observed record timestamps.",
      "Yes, because event-time triggers wake on the wall clock.", "Wall clock and stream time use different advancement rules.",
      "Yes, because committing offsets advances event time.", "Offset commits track record positions, not time.",
      "Quiet inputs can leave stream-time-based output pending.",
      "Test a silent input separately from a late record. Choose provisional results or a wall-clock reporting path if freshness requires it."),
    interviewQuestion("The join silently stops matching",
      "Two stream-stream join inputs print the same apparent key. A change altered the routing of only one input. What would you verify first?",
      "Effective co-partitioning of the serialized join keys. Repartition consistently where required.",
      "The human-readable key text is enough.", "Matching display text does not guarantee the same key bytes or partition.",
      "A longer join window fixes the routing.", "Time coverage cannot colocate keys assigned to different tasks.",
      "Partitioned joins depend on co-location and the topology’s key/time rules.",
      "Test key bytes and actual partitions. Measure repartition traffic and the state growth caused by larger windows."),
    interviewQuestion("Durable state, missed recovery SLO",
      "A moved task has to restore 120 GB at an effective 80 MB/s. The recovery target is one minute. What does the estimate show?",
      "About 25 minutes for replay alone. Change placement, footprint, or restoration throughput.",
      "A durable changelog implies the SLO is met.", "Recoverability does not establish recovery speed.",
      "Raise the consumer session timeout to make restore finish sooner.", "Heartbeat tolerance does not change restore bytes or bandwidth.",
      "In decimal units 120,000 MB ÷ 80 MB/s = 1,500 seconds, before assignment and contention.",
      "Evaluate local state reuse, standby tasks, and shorter state lifetimes. Measure restore during real workload and failure.")
  ]),
  interviewSkill("connect", "Connect, CDC, and data contracts", 9, 1, "connect", "d:4", [
    interviewQuestion("The snapshot-to-log gap",
      "A connector takes a snapshot, then starts reading the database change log at snapshot completion. A row changed during the snapshot. What can go wrong?",
      "A change may fall between the snapshot’s consistent point and the start of log consumption.",
      "Kafka offsets automatically close the database gap.", "Kafka cannot recover a database change never published.",
      "Adding tasks makes the snapshot consistent.", "Parallelism does not supply a source consistency boundary.",
      "Tie snapshot state to a source log coordinate. Handle overlap with versioned application rules.",
      "Inject writes during snapshot and restart. Confirm that the consumer reaches the final expected rows."),
    interviewQuestion("Plain upsert can move backward",
      "An orders sink upserts by order ID. It applies version 9 and then a replay of version 8. Why is the upsert alone insufficient?",
      "It may overwrite newer state with old data. Use an incoming-version predicate.",
      "The primary key enforces latest-version order.", "A unique key chooses the row, not which version wins.",
      "Drop every repeated order ID.", "That also drops legitimate later transitions for the same order.",
      "Duplicate identity and monotonic state are separate requirements.",
      "Test old, identical, newer and deleted states. Document the version or transactional ordering source."),
    interviewQuestion("The DLQ breaks causality",
      "A failed authorization goes to a dead-letter topic. The same key’s payment capture proceeds. Which design question matters first?",
      "Can capture proceed without authorization? If not, stop or isolate the key and define safe recovery.",
      "The dead-letter topic preserves the original processing order.", "Moving an event out of the main path allows later work to overtake it.",
      "Appending the authorization retry later repairs all earlier effects.", "Replay cannot undo an invalid capture that has already executed.",
      "The exception route trades ordering for availability. It must respect business dependencies.",
      "Give dead-letter work an owner, retention policy and replay audit trail. Test dependency order and compensation.")
  ]),
  interviewSkill("operations", "Capacity, incidents, and resilience", 10, 2, "ops", "s:4", [
    interviewQuestion("Compute the actual catch-up time",
      "Arrival is 1,100/s and service is 900/s for five minutes. Then service rises to 1,300/s while arrivals remain unchanged. How long to clear this backlog in the steady model?",
      "Five minutes. 60,000 accumulated records drain at 200/s of surplus.",
      "46 seconds, using 60,000 ÷ 1,300.", "New arrivals consume 1,100/s during recovery.",
      "It cannot clear because arrival used to exceed service.", "The recovery surplus is positive after the change.",
      "Use arrival minus completion during growth and completion minus arrival during recovery.",
      "Measure oldest age and rework alongside counts. Repeat the estimate for hot partitions, not just the fleet average."),
    interviewQuestion("All leaders online, some writes fail",
      "After a zone loss, all partitions still have leaders. Some acks=all writes fail. What should you examine first?",
      "ISR sizes relative to min.insync.replicas, replica placement and catch-up health.",
      "Only offline partition count.", "A valid leader can still have insufficient replicas for this acknowledgment policy.",
      "Only the client’s bootstrap list.", "Changing discovery does not repair a partition’s replica set.",
      "Write availability depends on the configured acknowledgment threshold, beyond leadership availability.",
      "Track publish success and under-minimum ISR. Keep enough spare capacity to rebuild replicas after a failure."),
    interviewQuestion("A secondary region writes too early",
      "Replication between regions is asynchronous. The primary becomes unreachable from the standby but may still accept writes. Both then accept strictly ordered changes to the same account. What is missing?",
      "Exclusive fenced write authority or an explicit conflict model, plus a recovery point for the lagged replica.",
      "Only consistent topic naming.", "Topic names do not synchronize independent writers.",
      "Only offset translation, which guarantees zero data loss.", "Translation cannot recreate writes never replicated.",
      "The secondary can lack acknowledged primary records. Concurrent independent writes make it harder to preserve order.",
      "Fence before promotion. Define RPO, reconcile uncertain commands, and test failback under active production load.")
  ]),
  interviewSkill("architecture", "Architecture and practical fit", 10, 3, "design", "2:4", [
    interviewQuestion("One group across five SSE gateways",
      "A through E share one Kafka group. B owns job 42’s partition, while the browser is connected to D. What is missing?",
      "A route or fan-out mechanism that gets the event from the group owner to the gateway serving the browser.",
      "A higher replication factor so each gateway consumes a replica.", "Broker replicas do not broadcast to every member of a consumer group.",
      "More frequent commits so D gets a copy.", "Commits track positions and have no browser routing semantics.",
      "Kafka group assignment and HTTP session placement are different distribution mechanisms.",
      "Use a per-job replay projection plus notification fan-out, or partition-aware routing with an explicit failover plan."),
    interviewQuestion("The shared offset as an SSE bookmark",
      "A projection reads many jobs from one partition. An API exposes the group’s committed offset as each browser’s sole replay bookmark. What flaw appears on reconnect?",
      "The offset describes shared group progress, not an individual authorized job timeline or the browser’s last applied event.",
      "A consumer group automatically maintains a separate cursor per browser.", "Only the group/partition progress is committed there.",
      "Reset the shared group for each reconnect.", "Resetting the group restarts work for other jobs and subscribers.",
      "An internal Kafka offset can help locate source data. Browser recovery still needs a cursor and history scoped to the job.",
      "Keep a per-job revision, query an authorized replay view, and transition to live updates without a catch-up gap."),
    interviewQuestion("Kafka for a small progress bar?",
      "An internal tool tracks 200 jobs/day. Users only need the most recent progress, and the database already keeps authoritative versioned status. What is proportionate?",
      "Start with the durable snapshot and bounded SSE updates. Add a log if requirements justify retained transitions or independent consumers.",
      "Use a Kafka cluster because SSE requires replay of every transition.", "The product allows intermediate progress events to be skipped.",
      "Use transient Pub/Sub as the only state store.", "A disconnected subscriber can miss a signal and has no recoverable state in Pub/Sub.",
      "A latest-state requirement can be met from existing durable state. Kafka’s additional capabilities carry operational costs.",
      "Measure freshness and fan-out. Revisit if audit history, new independent consumers, or buffering changes the requirements.")
  ])
);

const kafkaDesignInterviews = [
  {
    id: "booking",
    title: "Defend a flash sale with 99.95% write availability",
    prompt: "Kafka RF=3 and min ISR=2 spans three availability zones. A flash sale loses one zone and then a follower falls behind. Orders must never book an already allocated seat. Draw authority, the write path, recovery and a degraded mode. Which failures can Kafka absorb, and where can you change the design?",
    skills: ["replication", "transactions", "operations"],
    rubric: [
      "Locate seat allocation in an authoritative conditional transaction. Explain what an acknowledgment means and retain an idempotent command ID.",
      "Describe the stable ISR=2 and ISR=1 cases independently from controller quorum. State whether the business can accept reduced durability.",
      "Compare bounded waiting, rejecting new bookings, an outbox to absorb broker outages, and safe backlog catch-up. Size the remaining zones and list proof from a drill."
    ]
  },
  {
    id: "payments",
    title: "Review an exactly-once payment claim",
    prompt: "A team uses Kafka transactions, SQL, and a card provider. A provider accepts a capture, the HTTP reply is lost, and a worker restarts before committing. Find the flaw in the team’s exactly-once claim. Give a safer alternative and explain what you would test.",
    skills: ["producer", "consumer", "transactions"],
    rubric: [
      "Name each boundary and the distinct outcomes: Kafka offset, SQL row, and provider capture.",
      "Describe a durable intent keyed to a stable provider operation. Explain uncertain outcome, lookup or reconciliation, and duplicate callback handling.",
      "Trace crashes before and after each commit and prove what the user sees. Compare limits when the provider offers no idempotency contract."
    ]
  },
  {
    id: "hotkey",
    title: "Migrate a hot single-tenant partition",
    prompt: "One tenant uses 60% of a topic’s bandwidth. The team plans to double partitions, but strict order is required for every account. Design the migration and defend the new key, rollout, rollback and capacity model.",
    skills: ["partitioning", "retention", "operations"],
    rubric: [
      "Distinguish old append history, domain sequence, and possible remapping. Identify the smallest key scope with a real ordering invariant.",
      "State a migration barrier or stable mapping, how to handle in-flight readers, and a deduplication and version contract.",
      "Measure peak hot-partition load, reserve after failure, and drain time. Explain how rollback preserves the ordering promise."
    ]
  },
  {
    id: "projection",
    title: "Recover a stale projection without duplicating side effects",
    prompt: "A projection has been offline for ten days, the source retains seven, and the compacted state topic’s delete markers may have expired. Propose a recovery that also avoids re-sending past notifications.",
    skills: ["retention", "connect", "consumer"],
    rubric: [
      "Identify the missing interval and the exact snapshot-to-offset boundary of a usable recovery source.",
      "Rebuild a clean shadow view and validate deletions or revocations against the authority. Separate state rebuild from external delivery.",
      "Use version-aware writes, define safe cutover and rollback, and state how to test recipient histories and old offsets."
    ]
  },
  {
    id: "sse",
    title: "Keep live progress correct when gateway C dies",
    prompt: "100,000 browsers use SSE behind five gateways. Some users need only the latest percentage. An auditor needs every transition. Compare a database-only solution, Kafka plus projections, and Kafka with Redis fan-out. Explain when you would choose each.",
    skills: ["architecture", "partitioning", "operations"],
    rubric: [
      "Separate latest-state recovery from audit retention. Name the owner of each dataset and the scope of browser and Kafka cursors.",
      "Trace a reconnect after partial event 103, an event created while replaying, and a reconnect beyond retention. Explain authorization, duplicate handling and queue bounds.",
      "Estimate egress and fan-out, include recovery headroom and justify the operational cost of each store. Explain why a consumer group alone cannot broadcast to every gateway."
    ]
  },
  {
    id: "joins",
    title: "The event-time join is right but output is late",
    prompt: "Two streams join purchases to clicks. The window broadens to accept late evidence, restore time triples, and a quiet partition delays dashboards. Compare a tuning fix with an architecture change. Which evidence would decide?",
    skills: ["streams", "operations", "connect"],
    rubric: [
      "Describe key co-partitioning, event time, grace, and how state lives through task moves. Show a delayed event timeline.",
      "Budget state size and restore time under group movement. Compare provisional dashboard output and longer billing finalization.",
      "Specify how to detect ordering errors, reproducibly compare topology changes, and prove correctness and recovery SLO after rollout."
    ]
  }
];
