const mdbTrack = {
  name: "Message-Driven Beans",
  summary: "Trace Jakarta EE delivery from provider activation through an MDB, a transaction, and redelivery on failure.",
  units: [
    unit("MDB lifecycle, provider, and container", "Know who receives the message, who calls the Java method, and which deployment owns each role.", [
      section("Trace the receiving path",
        "A message-driven bean is a Jakarta Enterprise Beans component. A messaging provider and compatible container integration deliver messages to a managed endpoint. The container invokes onMessage. The application supplies business behavior, while container and provider are responsible for configured activation, pooling, transaction context and delivery recovery.",
        "An MDB needs a running container and configured destination and provider integration. Its annotation does not create a standalone consumer or a broker. In our lab, embeddable TomEE hosts the MDB and supplies its local messaging provider. The engine is not RabbitMQ. An actual RabbitMQ-backed deployment needs explicitly compatible Jakarta EE integration rather than just swapping a Maven client dependency."),
      section("Compare with Spring listeners",
        "Spring Framework manages @JmsListener endpoints through a listener container and ConnectionFactory. Spring AMQP similarly manages @RabbitListener endpoints against RabbitMQ. These are Spring-managed components with their own acknowledgment and transaction configuration. A Jakarta EE EJB container deploys @MessageDriven. If you already have a Spring application, pick the listener framework that matches the resource and policy rather than introducing Jakarta EE merely for asynchronous invocation.",
        "Verify destination binding, provider connection, listener readiness and startup behavior separately. A JVM can be healthy even though a misconfigured activation spec means no work is consumed.")
    ], "Does adding @MessageDriven to a Spring Boot component start a broker and register the bean?", "No. MDB activation needs an appropriate Jakarta EE container and provider. In Spring, configure a Spring listener container for the selected provider.", ["mdb-spec","tomee-mdb","spring-jms"], ["p:4","2:4"], "mdb-java"),

    unit("Activation, pooling, concurrency, and ordering", "Design the resource and concurrency boundaries of a managed worker.", [
      section("Represent the resource binding",
        "An MDB declaration and deployment configuration identify a destination and listener type. For Jakarta Messaging this commonly involves a queue or topic resource and provider properties. A container can pool bean instances and invoke different instances concurrently. Fields on one instance cannot represent global queue progress, total in-flight work or a durable dedupe registry.",
        "Ten deliveries can finish in a different order than they arrived when multiple listeners are processing. If the workload needs strict order for one order ID, use compatible routing plus an authoritative revision check or purposefully constrained concurrency. Measure whether limiting concurrency for a key causes an unacceptable backlog."),
      section("Budget concurrency across the pipeline",
        "If one database write uses a connection for 100 ms on average, a pool of 20 offers a rough ideal ceiling of 200 writes/s before other constraints. Raising listener concurrency to 100 does not expand that pool. It can increase waiting and timeouts. Bound consumption and size the listener pool, database pool and worker deadlines together.",
        "On termination, stop admission to the endpoint, let short work finish within a deadline, and handle unsettled work on recovery. A graceful stop is not guaranteed after process loss. Keep idempotency and redelivery correct even when no cleanup runs.")
    ], "Why can raising the MDB pool from 20 to 100 make throughput worse with a saturated 20-connection database pool?", "It increases waiting and retries without increasing the slow dependency’s capacity. Bound concurrency to match the downstream limit.", ["mdb-spec","jms-examples"], ["p:6","s:13"], "mdb-java"),

    unit("Container transactions and rollback-driven delivery", "Identify which resources can commit together and trace what happens when onMessage rolls back.", [
      section("What container-managed means",
        "For a transaction-aware MDB configuration, the container may invoke onMessage within a managed transaction and coordinate settlement with that transaction. Relational updates participate only if the configured resource and transaction manager actually enlist them. Incompatible or independent resources retain their separate outcomes. You cannot infer coordination from annotations alone.",
        "If the message is handled under a transaction and the operation must fail, mark rollback in the container context or use the applicable exception behavior. Returning normally after swallowing a failure can allow the container to complete successfully. The local TomEE lab explicitly marks the first delivery for rollback and uses the provider’s delivery count to recognize a subsequent attempt."),
      section("Defend external effects",
        "An HTTPS call generally is not a participant in the Jakarta transaction. If a payment succeeds and the listener marks rollback, the same logical command can be delivered again. Use a durable provider operation ID and reconcile ambiguous results rather than relying on rollback to undo the external call.",
        "Two-phase commit can coordinate compatible enlisted resources and has coordination and recovery costs. An outbox and idempotent receivers often make integration steps easier to reason about, with an eventually consistent contract. Draw which choice protects which business invariant and how you would observe a partial failure.")
    ], "An MDB catches a database error and returns normally. Can you assume the message will be redelivered?", "No. Check transaction status, applicable exception rules and provider policy. An uncaught failure or explicit rollback decision may be required to protect the intended effect.", ["mdb-spec","jms-examples"], ["d:7","p2:9"], "mdb-java"),

    unit("Retry, redelivery limits, and poisoned work", "Keep failed commands visible without repeating unsafe effects or starving valid traffic.", [
      section("Classify a failure before retry",
        "A temporary network error, an invalid payload and an unknown payment response need different actions. Delay retry for a temporarily unavailable dependency and cap overall age. For invalid data, use a dead-letter or quarantine path with the right owner. For uncertain financial outcomes, track and reconcile the original operation. Blind reprocessing can duplicate the effect.",
        "A delivery count helps diagnose a retry pattern but is scoped to provider delivery semantics. It does not prove how many HTTP calls completed or whether a database’s final transaction was applied. Retain a business event ID, attempt evidence and the authoritative result."),
      section("Operate the failure path",
        "Set a retry limit with a documented final destination. Monitor oldest pending message age, failure and redelivery fraction, DLQ growth and listener saturation. A large listener pool can amplify failures in a shared dependency. For ordered work, decide whether to stop a key, use compensation, or allow independent later events to continue.",
        "Verify deployment and redeployment when a consumer is working. Ensure the next handler can resume without losing work or double-applying an effect. Test provider-specific transaction, redelivery and dead-letter behavior instead of assuming a portable annotation provides an identical default.")
    ], "A bad authorization command goes to a dead-letter queue. Can the same key’s capture always proceed?", "No. Start from the business prerequisite. Isolate the key or reject the dependent command until authoritative evidence exists.", ["jms-spec","mdb-spec","rabbit-dlx"], ["d:11","t:5"]),

    unit("Order workflow capstone with Spring and Jakarta EE", "Defend which layer receives work and which layer enforces that an invoice is created once.", [
      section("Trace the end-to-end design",
        "An order and outbox row commit together. A publisher routes the invoice command. Choose either a Spring @JmsListener with a suitable JMS provider, Spring @RabbitListener with RabbitMQ, or an MDB on an actual Jakarta EE container. The worker records an invoice and the command identity transactionally in the datastore. The UI reads authoritative status or a versioned view.",
        "If a worker crashes after SQL commits and before settlement, the replacement may receive the command again. The duplicate guard belongs with the durable invoice effect. If only the UI gateway crashes, worker progress can continue independently. An SSE reconnect reads the authorized cursor from shared state."),
      section("Respect operational and migration boundaries",
        "When migrating an MDB to Spring, map destination binding, selector and subscription mode, concurrency, transaction manager, acknowledgment, retry, DLQ and startup semantics. Similar onMessage methods do not guarantee identical delivery behavior. Keep one logical owner for deduplication and verify rollback and redelivery against the intended provider.",
        "Choose the container and framework from existing deployment constraints and transaction requirements. If Java portability is irrelevant and the team relies heavily on native RabbitMQ routing and confirms, keep that explicit. If Jakarta EE already supplies managed transaction policy, use it with verified participating resources.")
    ], "What must the migration prove beyond compiling the listener annotations?", "Proof of equivalent delivery, resource participation, retry and user-visible effects under failure, with provider-specific rules verified.", ["spring-jms","spring-amqp","mdb-spec"], ["p:4","d:7"], "mdb-java")
  ]
};

const memcachedTrack = {
  name: "Memcached",
  summary: "Design a disposable distributed cache, trace the text protocol in Java, and prevent cache failures from taking down the origin.",
  units: [
    unit("Cache-aside, text protocol, and ownership", "Understand what is stored, who selects a cache node, and how a cache miss recovers.", [
      section("Walk a cache lookup",
        "The API reads product 99 from Memcached using a stable key such as tenant:42:catalog:v2:99. On a hit it decodes a disposable representation. On a miss it reads the database and fills the cache with an explicit TTL. A cache entry does not establish that an order was committed, and a missing key need not mean the database row was deleted.",
        "The basic text protocol returns a VALUE line with metadata and a byte count, then the value bytes, CRLF and END. Read the exact byte count, not character count or an arbitrary socket read. A cache miss returns END. The Java lab implements a deliberately small subset and uses timeouts. Use a maintained client and connection management for real systems."),
      section("Separate key routing from authoritative placement",
        "A conventional Memcached deployment selects a node using a client or proxy policy. Core cache nodes need not coordinate key placement or distribute replicas themselves. Node addition or loss can remap keys and cause misses, even if the database is healthy. Plan shared membership and consistent key scope across clients. A routing proxy can centralize some of those decisions under its configured policy.",
        "Use Memcached when the requirement is predominantly cheap, disposable key/value access. Compare Redis when operations need richer structures, server-side data manipulation or retained Streams. Compare an in-process cache when work is instance-local and independently warming each replica is acceptable.")
    ], "Can a missing cache entry prove that a product is deleted?", "No. Fetch authoritative state or use a deliberately bounded negative-cache entry that can expire or be invalidated when the object is created.", ["memcached-text","memcached-usage"], ["g:13","d:2"], "memcached-java"),

    unit("TTL, eviction, allocation, and memory sizing", "Estimate cache effectiveness, physical memory and unexpected early misses.", [
      section("Understand item lifetime",
        "Expiration is a lifetime policy. Eviction can remove items under memory pressure before their TTL. Memcached also interprets expiration values above 30 days as Unix timestamps in its basic protocol. Zero means no expiry by that setting, while removal through capacity pressure can still happen. Bound churn and use expiry deliberately for freshness and recovery.",
        "Memory includes the key, value, item metadata and allocator accounting. Slab classes serve different item sizes, so free memory or low eviction rates in one class can coexist with pressure in another. Changing payload encoding, item limits or mix can shift the observed behavior without moving the request rate."),
      section("Work capacity and freshness",
        "Suppose four million items occupy a measured mean of 290 bytes each. That is roughly 1.16 GB before additional operational headroom or replicas imposed by a routing design. Choose the effective working set from request frequency and cost. Do not size solely from the count of database rows if many rows are cold.",
        "Use staggered TTL or refresh policy to spread misses. TTL is a freshness backstop, not a strict global consistency mechanism after invalidation races. Track item age and eviction where the actual workload suffers. Test a high-volume rebuild with realistic payloads and expiration distribution.")
    ], "In the basic protocol, is 3,000,000 equivalent to a relative expiry of about 35 days?", "No. It exceeds the 30-day relative-time boundary and is interpreted as an absolute Unix timestamp.", ["memcached-text","memcached-performance"], ["1:2","g:13"], "memcached-java"),

    unit("Cache stamps, invalidation races, and CAS", "Prevent stale fills and protect the database when many requests miss at once.", [
      section("Model a stale-fill race",
        "Reader A misses, reads database v7 and pauses. Writer B commits v8 and deletes the cache entry. A then fills with v7. The delete did not fence an older in-flight fill. You can use immutable versioned keys with a current-version reference, or accept bounded staleness and make sensitive reads bypass the cache. A version has to be checked or established under the appropriate authority.",
        "The gets operation can expose a CAS token for an existing item. The cas command replaces that item only if the token still matches. If a concurrent update changed the token, the request must be reconciled. CAS coordinates a Memcached entry. It is not a lock on a database row and cannot preserve an invariant spanning entries or systems."),
      section("Use a miss budget",
        "At 12,000 reads/s, 95% hit rate leaves 600 database reads/s. If safe capacity is 600, the system has no reserve at that hit rate. At 90% hits, 1,200/s reaches the origin. Coalesce a hot key’s misses and use a global database concurrency cap as well. More cache nodes alone do not create a safe fall-through policy.",
        "Cacheable catalog previews and correctness-critical checkout can use separate policies. Serve bounded stale catalog data if allowed. Reserve origin resources for writes or authoritative reads. Measure request coalescing efficiency, refresh work, number of hot keys and wait-time distribution when the cache becomes cold.")
    ], "If a CAS update protects a cache key, does that prove a concurrent checkout cannot overbook SQL inventory?", "No. Enforce the inventory predicate in the authoritative database transaction. CAS can help coordinate a cache item only.", ["memcached-text","memcached-usecases","lb-overload"], ["g:13","d:7"], "memcached-java"),

    unit("Key placement, node loss, hot keys, and timeouts", "Prove that cache failure degrades service without collapsing the origin.", [
      section("Pick stable placement and account for misses",
        "Modulo placement can move a large fraction of keys when node count changes. Consistent hashing can keep many keys on their previous node while moving the ranges affected by membership. Clients need a compatible view of membership and key hashing, or different application replicas may populate different cache nodes for the same logical key.",
        "A single hot key can saturate one shard even when requests spread evenly across other keys. Consistent hashing does not split requests to that key. Coalesce misses, consider an in-process read-through layer with its own staleness policy or distribute the hot data explicitly. If proxy-based replication is contemplated, measure extra writes and consistency behavior."),
      section("Do not hide the failure in retry",
        "Short cache deadlines protect application latency and origin admission. If the cache is unavailable, unlimited parallel origin calls can take the database down. Cap fallback, prioritize essential reads, apply jitter to refreshes and warm the cache slowly. Distinguish timeouts from ordinary misses in metrics, even if both reach a shared fallback routine.",
        "Observe hits and misses, node timeouts, evictions and origin latency independently. Drill one failed node and one completely cold cache. During membership changes compare locality and rehydration rate. Require unresolved consumers to stop sending work after their own deadline.")
    ], "Would adding a new cache node split a single 5,000 requests/s catalogue key automatically?", "No. A key still maps to one placement under ordinary hashing. Address the key’s individual load or change its distribution contract.", ["memcached-timeouts","memcached-performance","lb-overload"], ["1:5","s:13"]),

    unit("Redis, Memcached, Spring Cache, and database authority", "Choose a cache integration with clear behavior under outages and no hidden correctness assumptions.", [
      section("Choose the store and Java integration independently",
        "Spring Cache offers a CacheManager abstraction and annotations such as @Cacheable. A cache provider remains responsible for actual storage, TTL and failure policy. Spring Boot lists a Redis cache integration through Spring Data Redis. For Memcached use a chosen client directly or a compatible cache adapter or custom CacheManager. Do not assume the cache starter supplies Memcached support automatically.",
        "A plain Java memoizing cache can cover small single-process data. Memcached serves disposable shared values, Redis also provides richer operations and separate persistence and replication choices, and the database should own critical invariants unless you deliberately choose and prove another authority."),
      section("Use the right evidence in live delivery",
        "A Memcached hit may return order revision 104 while the authoritative database already holds 105. For status recovery, define how stale a snapshot may be and when to fetch authoritative state. A cache is not a chronological stream and cannot replay missing transitions after Last-Event-ID. Use retained application history when every transition matters.",
        "Treat TTL, serialization, key shape and outage response as part of the Spring integration contract. Test exceptions and cold starts, and inspect visit counts at the source. If a read demands authority, avoid letting a framework annotation silently substitute an obsolete value.")
    ], "Does adding @Cacheable and a cache starter give Spring a replayable or durable Memcached history?", "No. The provider and the business contract define storage behavior. Use the cache for a disposable snapshot and a separate authoritative history when needed.", ["spring-cache","spring-boot-cache","memcached-usage"], ["g:13","1:12"], "memcached-java")
  ]
};
