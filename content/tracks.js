function unit(title, summary, sections, exercise, answer, sources, references, lab) {
  return { title, summary, sections, exercise, answer, sources, references, lab };
}

const trackSources = {
  "rabbit-exchanges": ["RabbitMQ exchanges", "https://www.rabbitmq.com/docs/exchanges"],
  "rabbit-java": ["RabbitMQ Java client API guide", "https://www.rabbitmq.com/client-libraries/java-api-guide"],
  "rabbit-confirms": ["RabbitMQ acknowledgments and publisher confirms", "https://www.rabbitmq.com/docs/confirms"],
  "rabbit-reliability": ["RabbitMQ reliability guide", "https://www.rabbitmq.com/docs/reliability"],
  "rabbit-dlx": ["RabbitMQ dead letter exchanges", "https://www.rabbitmq.com/docs/dlx"],
  "rabbit-quorum": ["RabbitMQ quorum queues", "https://www.rabbitmq.com/docs/quorum-queues"],
  "rabbit-streams": ["RabbitMQ streams", "https://www.rabbitmq.com/docs/streams"],
  "rabbit-jms": ["RabbitMQ JMS client", "https://www.rabbitmq.com/client-libraries/jms-client"],
  "j2ee-jms-transactions": ["J2EE tutorial · JMS, message-driven beans, and transaction management", "https://docs.oracle.com/javaee/1.4/tutorial/doc/JMS7.html"],
  "jms-spec": ["Jakarta Messaging 3.1 specification", "https://jakarta.ee/specifications/messaging/3.1/jakarta-messaging-spec-3.1"],
  "jms-concepts": ["Jakarta Messaging concepts", "https://jakarta.ee/learn/jakartaee-tutorial/current/messaging/jms-concepts/jms-concepts.html"],
  "artemis-jms": ["ActiveMQ Artemis JMS documentation", "https://artemis.apache.org/components/artemis/documentation/latest/using-jms.html"],
  "mdb-spec": ["Jakarta Enterprise Beans 4.0 specification", "https://jakarta.ee/specifications/enterprise-beans/4.0/jakarta-enterprise-beans-spec-core-4.0"],
  "tomee-mdb": ["Apache TomEE example of a message-driven bean", "https://tomee.apache.org/latest/examples/simple-mdb.html"],
  "jms-examples": ["Jakarta Messaging examples", "https://jakarta.ee/learn/docs/jakartaee-tutorial/current/messaging/jms-examples/jms-examples.html"],
  "spring-jms": ["Spring Framework JMS", "https://docs.spring.io/spring-framework/reference/integration/jms.html"],
  "spring-amqp": ["Spring AMQP", "https://docs.spring.io/spring-amqp/reference/"],
  "memcached-text": ["Memcached text protocol", "https://docs.memcached.org/protocols/basic/"],
  "memcached-usage": ["Memcached usage guide", "https://docs.memcached.org/"],
  "memcached-performance": ["Memcached performance guide", "https://docs.memcached.org/serverguide/performance/"],
  "memcached-usecases": ["Memcached use cases", "https://docs.memcached.org/userguide/usecases/"],
  "memcached-timeouts": ["Memcached timeout troubleshooting", "https://docs.memcached.org/troubleshooting/timeouts/"],
  "spring-cache": ["Spring Framework cache strategies", "https://docs.spring.io/spring-framework/reference/integration/cache/strategies.html"],
  "spring-boot-cache": ["Spring Boot cache providers", "https://docs.spring.io/spring-boot/reference/io/caching.html"],
  "sse-parser": ["WHATWG SSE event-stream interpretation", "https://html.spec.whatwg.org/multipage/server-sent-events.html#event-stream-interpretation"],
  "sse-id": ["WHATWG Last-Event-ID", "https://html.spec.whatwg.org/multipage/server-sent-events.html#the-last-event-id-header"],
  "sse-api": ["WHATWG EventSource interface", "https://html.spec.whatwg.org/multipage/server-sent-events.html#the-eventsource-interface"],
  "ws-rfc": ["RFC 6455 WebSocket frames", "https://www.rfc-editor.org/rfc/rfc6455.html#section-5"],
  "ws-http2": ["RFC 8441 Extended CONNECT", "https://www.rfc-editor.org/rfc/rfc8441.html#section-4"],
  "ws-browser": ["WHATWG WebSocket browser behavior", "https://websockets.spec.whatwg.org/"],
  "ws-buffer": ["WHATWG WebSocket bufferedAmount", "https://websockets.spec.whatwg.org/#dom-websocket-bufferedamount"],
  "ws-origin": ["RFC 6455 Origin considerations", "https://www.rfc-editor.org/rfc/rfc6455.html#section-10.2"],
  "proxy-buffer": ["NGINX response buffering", "https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_buffering"],
  "proxy-upstream": ["NGINX upstream retries", "https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_next_upstream"],
  "lb-stream": ["NGINX TCP and UDP proxying", "https://nginx.org/en/docs/stream/ngx_stream_proxy_module.html"],
  "lb-http2": ["RFC 9113 HTTP/2 streams and multiplexing", "https://www.rfc-editor.org/rfc/rfc9113.html#section-5"],
  "lb-frontend": ["Google SRE: Load balancing at the frontend", "https://sre.google/sre-book/load-balancing-frontend/"],
  "lb-datacenter": ["Google SRE: Load balancing in the datacenter", "https://sre.google/sre-book/load-balancing-datacenter/"],
  "lb-upstream": ["NGINX upstream selection algorithms", "https://nginx.org/en/docs/http/ngx_http_upstream_module.html"],
  "lb-health": ["AWS ALB target health checks", "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html"],
  "lb-targets": ["AWS ALB target routing and draining", "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html"],
  "lb-overload": ["Google SRE: Handling overload", "https://sre.google/sre-book/handling-overload/"],
  "lb-retries": ["Google SRE: Addressing cascading failures", "https://sre.google/sre-book/addressing-cascading-failures/"],
  "lb-forwarded": ["RFC 7239 Forwarded HTTP header", "https://www.rfc-editor.org/rfc/rfc7239.html"],
  quick: ["Kafka quickstart", "https://kafka.apache.org/44/getting-started/quickstart/"],
  "rabbit-launch": ["RabbitMQ launch announcement · PDF p. 1", "https://www.rabbitmq.com/resources/RabbitMQ_PressRelease_080207.pdf#page=1"],
  "rabbit-streams-history": ["RabbitMQ 3.9 introduces Streams", "https://www.rabbitmq.com/blog/2021/07/13/rabbitmq-streams-overview"],
  "rabbit-release-history": ["RabbitMQ release history", "https://www.rabbitmq.com/release-information"],
  "kafka-share-design": ["Kafka share groups and acquisition locks", "https://kafka.apache.org/design/"],
  "rabbit-consumer-timeout": ["RabbitMQ delivery acknowledgment timeout", "https://www.rabbitmq.com/docs/consumers#delivery-acknowledgement-timeout"],
  "postgres-unique-index": ["PostgreSQL unique-index checks", "https://www.postgresql.org/docs/current/index-unique-checks.html"],
  "postgres-read-committed": ["PostgreSQL Read Committed and concurrent inserts", "https://www.postgresql.org/docs/current/transaction-iso.html#XACT-READ-COMMITTED"],
  "postgres-insert-conflict": ["PostgreSQL INSERT and ON CONFLICT", "https://www.postgresql.org/docs/current/sql-insert.html#SQL-ON-CONFLICT"],
  "rabbit-requeue": ["RabbitMQ automatic requeueing on consumer failure", "https://www.rabbitmq.com/docs/confirms#when-consumers-fail-or-lose-connection-automatic-requeueing"],
  "kafka-share-release": ["Kafka 4.2 share groups", "https://kafka.apache.org/blog/2026/02/17/apache-kafka-4.2.0-release-announcement/"],
  "kafka-origin": ["Apache Kafka incubation and graduation", "https://incubator.apache.org/projects/kafka.html"],
  "kafka-history": ["Apache Kafka release archive", "https://kafka.apache.org/community/downloads/"],
  "kafka-paper": ["Original Kafka paper · PDF p. 1", "https://www.cs.cmu.edu/~15721-f24/papers/Kafka.pdf#page=1"],
  design: ["Kafka design and guarantees", "https://kafka.apache.org/44/design/design/"],
  kraft: ["KRaft operations", "https://kafka.apache.org/44/operations/kraft/"],
  broker: ["Kafka broker configuration", "https://kafka.apache.org/44/configuration/broker-configs/"],
  "topic-expansion": ["Kafka operations · adding partitions to a topic", "https://kafka.apache.org/44/operations/basic-kafka-operations/#modifying-topics"],
  producer: ["Kafka producer configuration", "https://kafka.apache.org/44/configuration/producer-configs/"],
  "producer-api": ["Java KafkaProducer API", "https://kafka.apache.org/44/javadoc/org/apache/kafka/clients/producer/KafkaProducer.html"],
  consumer: ["Kafka consumer configuration", "https://kafka.apache.org/44/configuration/consumer-configs/"],
  "kafka-hardware": ["Apache Kafka 4.4 · Hardware and OS", "https://kafka.apache.org/44/operations/hardware-and-os/"],
  "kafka-flush": ["Hardware and OS · Flush and crash recovery", "https://kafka.apache.org/44/operations/hardware-and-os/#application-vs-os-flush-management"],
  "kafka-filesystems": ["Hardware and OS · Filesystem selection and mount options", "https://kafka.apache.org/44/operations/hardware-and-os/#filesystem-selection"],
  "kafka-controller-disk": ["Hardware and OS · Replacing a KRaft controller disk", "https://kafka.apache.org/44/operations/hardware-and-os/#replace-kraft-controller-disk"],
  "kafka-io-design": ["Kafka design · Batch I/O, page cache, and byte copying", "https://kafka.apache.org/44/design/design/#efficiency"],
  "kafka-hardware-paper": ["Original Kafka paper · File cache and sendfile · PDF page 3", "https://www.cs.cmu.edu/~15721-f24/papers/Kafka.pdf#page=3"],
  "kafka-monitoring": ["Kafka 4.4 · Broker and client metrics", "https://kafka.apache.org/44/operations/monitoring/"],
  "kafka-disk-pdf": ["Systems Performance · Disk performance methods · PDF page 57", "study-pdf/perf-io.pdf#page=57"],
  "kafka-tcp-pdf": ["Systems Performance · TCP send path · PDF page 53", "study-pdf/perf-net.pdf#page=53"],
  "offset-storage": ["Kafka documentation · Where committed offsets are stored", "https://kafka.apache.org/40/implementation/distribution/#consumer-offset-tracking"],
  "group-offsets": ["Kafka Admin API · List committed group offsets", "https://kafka.apache.org/44/javadoc/org/apache/kafka/clients/admin/Admin.html#listConsumerGroupOffsets(java.lang.String)"],
  "consumer-api": ["Java KafkaConsumer API", "https://kafka.apache.org/44/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html"],
  topic: ["Kafka topic configuration", "https://kafka.apache.org/44/configuration/topic-configs/"],
  streams: ["Kafka Streams concepts", "https://kafka.apache.org/44/streams/core-concepts/"],
  "streams-delivery-join": ["Kafka Streams · windowed stream joins", "https://kafka.apache.org/44/streams/developer-guide/dsl-api/#kstream-kstream-join"],
  "streams-restore-state": ["Kafka Streams · restoring processing state", "https://kafka.apache.org/44/streams/developer-guide/running-app/"],
  "streams-config": ["Kafka Streams configuration", "https://kafka.apache.org/44/streams/developer-guide/config-streams/"],
  connect: ["Kafka Connect documentation", "https://kafka.apache.org/44/kafka-connect/"],
  ops: ["Kafka operations", "https://kafka.apache.org/44/operations/"],
  security: ["Kafka security", "https://kafka.apache.org/44/security/"],
  "redis-cache-aside": ["Redis documentation · Cache-aside reads and write invalidation", "https://redis.io/docs/latest/develop/use-cases/cache-aside/"],
  "redis-types": ["Redis data types", "https://redis.io/docs/latest/develop/data-types/"],
  "redis-expire": ["EXPIRE", "https://redis.io/docs/latest/commands/expire/"],
  "redis-scan": ["SCAN", "https://redis.io/docs/latest/commands/scan/"],
  "redis-eviction": ["Redis eviction policies", "https://redis.io/docs/latest/develop/reference/eviction/"],
  "redis-incr": ["INCR and rate limiting", "https://redis.io/docs/latest/commands/incr/"],
  "redis-pipe": ["Redis pipelining", "https://redis.io/docs/latest/develop/using-commands/pipelining/"],
  "redis-tx": ["Redis transactions", "https://redis.io/docs/latest/develop/using-commands/transactions/"],
  "redis-eval": ["Redis Lua scripting", "https://redis.io/docs/latest/develop/programmability/eval-intro/"],
  "redis-persistence": ["Redis persistence", "https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/"],
  "redis-repl": ["Redis replication", "https://redis.io/docs/latest/operate/oss_and_stack/management/replication/"],
  "redis-sentinel": ["Redis Sentinel", "https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/"],
  "redis-cluster": ["Redis Cluster operations", "https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/"],
  "redis-spec": ["Redis Cluster specification", "https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/"],
  "redis-pubsub": ["Redis Pub/Sub delivery semantics", "https://redis.io/docs/latest/develop/pubsub/"],
  "redis-xrange": ["Redis XRANGE · Ordered ranges and COUNT", "https://redis.io/docs/latest/commands/xrange/"],
  "redis-encoding": ["Redis OBJECT ENCODING · Streams as a radix tree of listpacks", "https://redis.io/docs/latest/commands/object-encoding/"],
  "redis-stream-source": ["Redis 8.0 stream implementation · ID encoding and listpacks", "https://github.com/redis/redis/blob/8.0.0/src/t_stream.c"],
  "redis-streams": ["Redis Streams", "https://redis.io/docs/latest/develop/data-types/streams/"],
  "redis-xread": ["XREAD", "https://redis.io/docs/latest/commands/xread/"],
  "redis-xautoclaim": ["XAUTOCLAIM", "https://redis.io/docs/latest/commands/xautoclaim/"],
  "redis-latency": ["Diagnose Redis latency", "https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency/"],
  "redis-security": ["Redis security", "https://redis.io/docs/latest/operate/oss_and_stack/management/security/"]
};

const systemsTrackKeys = ["rabbitmq", "jms", "mdb", "memcached"];

function distributedTracks() {
  return {
    kafka: kafkaTrack,
    redis: redisTrack,
    "load-balancing": loadBalancingTrack,
    rabbitmq: rabbitmqTrack,
    jms: jmsTrack,
    mdb: mdbTrack,
    memcached: memcachedTrack
  };
}

function showSystemsTrackIndex() {
  const tracks = distributedTracks();
  main.innerHTML = `<section class="intro"><h1>Messaging and Caching</h1>
    <p>Follow an order through delivery, invoice processing, retries, and cached reads. Start with RabbitMQ for broker behavior, JMS and MDB for Java worker integration, and Memcached for replaceable read data.</p>
    <p><a href="technology-choices.html">Compare the technologies in one design</a> · <a href="data-consistency.html">Data and Consistency</a> · <a href="java-enterprise.html">Java Enterprise and Spring</a></p></section>
    ${systemsTrackKeys.map(key => {
      const track = tracks[key];
      return `<section class="panel"><h2><a href="#${key}">${e(track.name)}</a></h2>
        <p>${track.units.length} lessons · ${e(track.summary)}</p>
        <p><a href="#${key}-01-lab">Java lab</a> · <a href="#${key}-interview">Adaptive interview</a> · <a href="#${key}-interview-design">Design interviews</a></p></section>`;
    }).join("")}`;
}

function trackLink(key, number) {
  return "#" + key + "-" + String(number).padStart(2, "0");
}

function showTrackIndex() {
  main.innerHTML = `<section class="intro"><h1>Kafka and Redis</h1>
    <p>Work through both tracks to see how a distributed log, a live channel, and a retained stream solve different delivery and recovery problems.</p>
    <p><a href="technology-choices.html">Choosing messaging, caching, and live delivery</a></p></section>
    ${["kafka", "redis"].map(key => {
      const track = distributedTracks()[key];
      return `
      <section class="panel"><h2><a href="#${key}">${e(track.name)}</a></h2>
      <p>${track.units.length} lessons${track.intro ? " and an introduction" : ""} · ${e(track.summary)}</p>
      <p>${track.intro ? '<a href="#' + key + '-00">Start with ' + e(track.intro.title) + '</a> · ' : ""}<a href="#${key}-interview">Adaptive ${e(interviews[key].name)} interview practice</a></p></section>`;
    }).join("")}
    <section class="panel"><h2>Compare the delivery contracts</h2>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Kafka and Redis delivery contracts">
      <table><thead><tr><th scope="col">Mechanism</th><th scope="col">What readers can recover</th><th scope="col">How readers share work</th></tr></thead><tbody>
        <tr><th scope="row">Redis Pub/Sub</th><td>Live publications while subscribed</td><td>Each current subscriber can receive the same message</td></tr>
        <tr><th scope="row">Redis Streams</th><td>Entries still present after a stream ID</td><td>Independent readers or groups with individual pending entries</td></tr>
        <tr><th scope="row">Kafka</th><td>Retained records after a partition position, subject to cleanup policy</td><td>Independent groups and partition assignment within each ordinary group</td></tr>
      </tbody></table></div></section>
    <section class="panel"><h2>Start from SSE</h2>
    <p><a href="#lesson-15">Revisit SSE and WebSocket</a>, then use the capstones to work through a gateway outage with a recoverable event history.</p></section>`;
}

const trackWalkthroughs = {
  "#kafka-02": [
    [
      "Key by match",
      "The producer keys each Match 80 delivery by match ID. With stable partitioning, those deliveries go to the same partition."
    ],
    [
      "Check the hot partition",
      "A busy match can fill one partition even while other partitions have capacity."
    ],
    [
      "Decide the ordering boundary",
      "Splitting one match across partitions increases parallelism. If the score must remain ordered, introduce a sequencer or keep one ordered partition for that match."
    ]
  ],
  "#kafka-03": [
    [
      "Three replicas in sync",
      "Broker A leads the partition. B and C replicate the log."
    ],
    [
      "Leader A fails",
      "With a functioning metadata quorum and an eligible in-sync replica, the controller can elect B. C can follow B."
    ],
    [
      "Check writes separately",
      "If only B remains in the ISR and min.insync.replicas is 2, a producer using acks=all cannot write until enough replicas rejoin."
    ]
  ],
  "#kafka-07": [
    [
      "The same key changes",
      "Match 80’s score has entries at offsets 25 and 26."
    ],
    [
      "Compaction runs",
      "Compaction can discard the older version of that key. Remaining records keep their original offsets."
    ],
    [
      "Choose what to replay",
      "A consumer can rebuild the latest state from retained compacted records. Keep a separate retained event history if audit needs every correction."
    ]
  ],
  "#kafka-08": [
    [
      "Payment arrives",
      "Store the payment under its order key in the join’s state."
    ],
    [
      "Refund arrives",
      "With compatible partitioning, the refund can join the matching stored payment if it falls in the allowed window."
    ],
    [
      "Task restarts",
      "Rebuild the state from the changelog where configured. The join still depends on the configured timestamps, window, and grace period."
    ]
  ],
  "#kafka-09": [
    [
      "Commit the source update",
      "The database commits a Match 80 correction and records it in its change log."
    ],
    [
      "Capture the change",
      "A CDC source connector reads that log and publishes a Kafka record."
    ],
    [
      "Recover the connector",
      "The connector resumes from its saved source position. A downstream consumer has its own Kafka position and should handle replay according to the connector’s delivery guarantees."
    ]
  ],
  "#redis-04": [
    [
      "Primary accepts a correction",
      "The score changes from four runs to two and the primary acknowledges."
    ],
    [
      "The primary fails early",
      "The replica has not yet received the correction."
    ],
    [
      "Sentinel promotes a replica",
      "Availability returns, although the promoted replica can show the old value. Asynchronous replication and disk persistence protect against different failures."
    ]
  ],
  "#redis-05": [
    [
      "Compute the slot",
      "Keys with the same valid {match80} hash tag use the same Redis Cluster slot."
    ],
    [
      "Move the slot",
      "The client can get an ASK redirection while migration is in progress and send the next command with ASKING to the indicated node."
    ],
    [
      "Refresh routing",
      "A MOVED response indicates the slot’s owning node. A cluster-aware client updates its routing information."
    ]
  ],
  "#redis-08": [
    [
      "Memory reaches maxmemory",
      "Redis checks the configured eviction policy as memory pressure builds."
    ],
    [
      "Policy selects behavior",
      "An eviction policy can remove a key. With noeviction, commands that need additional memory can fail instead."
    ],
    [
      "Trace the application effect",
      "If the score cache entry disappears, Scorecard sees a miss. Apply limits to origin fallback so a wave of misses remains manageable."
    ]
  ],
  "#load-balancing-02": [
    [
      "Two uneven connections",
      "Animesh has one long-lived stream. Aditya is idle."
    ],
    [
      "Round robin chooses by turn",
      "The next request may still go to Animesh because the algorithm rotates through targets."
    ],
    [
      "Least connections uses another signal",
      "With that policy, the request can go to Aditya. Compare active connections with actual work before choosing a policy."
    ]
  ],
  "#load-balancing-06": [
    [
      "Three zones share the load",
      "Each zone handles one third of the traffic in this example."
    ],
    [
      "One zone goes away",
      "The two survivors each take one half. Their traffic grows by a factor of 3/2."
    ],
    [
      "Check failover capacity",
      "A zone normally at 70% would need 105% under equal redistribution. Routing can recover before there is enough capacity."
    ]
  ],
  "#load-balancing-07": [
    [
      "Nalam sends an HTTPS request",
      "The TLS-terminating balancer can read request headers after decryption."
    ],
    [
      "Apply the trust boundary",
      "The balancer sanitizes untrusted forwarding headers and sets forwarding metadata according to its policy."
    ],
    [
      "Backend evaluates the trusted hop",
      "The application uses that metadata only from the configured trusted proxy."
    ]
  ],
  "#load-balancing-08": [
    [
      "Nalam reports a slow response",
      "Collect proxy request timing and the trace for that request."
    ],
    [
      "Find the delay",
      "A slow upstream connect and a slow application response lead to different diagnoses."
    ],
    [
      "Compare across targets",
      "Separate a single failing backend from a common bottleneck before retrying or moving more traffic."
    ]
  ],
  "#rabbitmq-04": [
    [
      "Quorum queue has three members",
      "The leader handles a publish and replication establishes whether the broker can confirm it."
    ],
    [
      "Leader fails",
      "A majority can elect a replacement. With one out of three members reachable, the queue lacks a majority."
    ],
    [
      "Retry with a stable identity",
      "A publisher that lost the confirm may retry a message the queue already received. Consumers should handle duplicates safely."
    ]
  ],
  "#jms-04": [
    [
      "Producer sets a time to live",
      "A job message waits in a JMS destination with an expiration."
    ],
    [
      "Consumer reconnects late",
      "The provider can expire the old message before delivery."
    ],
    [
      "Choose the contract",
      "Treat expiry as a delivery limit. Track durable business deadlines and outcomes separately when the workflow needs them."
    ]
  ],
  "#mdb-04": [
    [
      "Container invokes onMessage",
      "The MDB gets the job message and starts processing."
    ],
    [
      "The transaction rolls back",
      "The delivery becomes eligible for redelivery under the configured provider policy."
    ],
    [
      "Repeated failure reaches the limit",
      "The configured dead-letter path keeps poisoned work visible. A stable job ID lets a retry avoid duplicating a committed effect."
    ]
  ],
  "#memcached-04": [
    [
      "Match 80 key maps to one cache node",
      "The Memcached client chooses where to look for the score."
    ],
    [
      "The cache node fails",
      "A remapped key can miss because the surviving node has no cached copy."
    ],
    [
      "Protect the authoritative store",
      "Coalesce repeated misses for the same score and limit concurrent origin requests. Refill after the first successful fetch."
    ]
  ]
};

const trackVisuals = {
  "#kafka-00": ["#kafka-00-flow", "Animate the Match 80 event log"],
  "#kafka-01": ["#kafka-01-flow", "Animate records, partitions, and offsets"],
  "#kafka-11": ["#kafka-11-flow", "Animate a record through Broker A"],
  "#redis-00": ["#redis-00-architecture", "Animate the request with and without Redis"],
  "#redis-07": ["#redis-07-flow", "Animate the Redis Streams radix tree"],
  "#load-balancing-01": ["tls-handshake.html#load-balancer-visibility", "Animate what L4 and L7 can see"],
  "#load-balancing-05": ["sse-websocket.html#load-balancer-crash", "Animate the SSE failover"]
};

function bindTrackSteps(root, guided, label) {
  const steps = [...root.querySelectorAll("[data-lab-step]")];
  const mode = root.querySelector("[data-lab-mode]");
  const previous = root.querySelector("[data-lab-previous]");
  const next = root.querySelector("[data-lab-next]");
  const status = root.querySelector("[data-lab-status]");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0;
  let animation;

  function render(animate = false) {
    steps.forEach((step, position) => { step.hidden = guided && position !== index; });
    mode.textContent = guided ? "Show all steps" : label;
    previous.hidden = next.hidden = !guided;
    previous.disabled = index === 0;
    next.textContent = index === steps.length - 1 ? "Replay" : "Next step";
    status.textContent = guided ? "Step " + (index + 1) + " of " + steps.length + " · " +
      steps[index].querySelector("h3").textContent : "";
    animation?.cancel();
    if (guided && animate && !reduceMotion.matches) {
      animation = steps[index].animate([{transform:"translateY(7px)"},{transform:"translateY(0)"}],{duration:240,easing:"ease-out"});
    }
  }

  mode.addEventListener("click", () => { guided = !guided; render(true); });
  previous.addEventListener("click", () => { index = Math.max(0,index - 1); render(true); });
  next.addEventListener("click", () => { index = (index + 1) % steps.length; render(true); });
  render();
}

function showTrack(key, number) {
  const track = distributedTracks()[key];
  const first = track.intro ? 0 : 1;
  const current = number === 0 ? track.intro : track.units[number - 1];
  const systemsTrack = systemsTrackKeys.includes(key);
  const overview = key === "load-balancing" ? "#home" : systemsTrack ? "#systems-tracks" : "#data-tracks";
  const overviewLabel = key === "load-balancing" ? "Textbook" : systemsTrack ? "Messaging and Caching" : "Both tracks";

  if (!current) {
    const { skills, designs } = interviews[key];
    const questionCount = skills.reduce((total, skill) => total + skill.questions.length, 0);
    main.innerHTML = `<section class="intro"><h1>${e(track.name)}</h1><p>${e(track.summary)}</p>
      <p><a href="${overview}">${overviewLabel}</a></p></section>
      <section class="panel"><h2>Interview practice</h2><p>${questionCount} questions and ${designs.length} open-ended design interviews.</p>
      <p><a href="#${key}-interview">Start adaptive practice</a> · <a href="#${key}-interview-design">Open design interviews</a></p></section>
      <section class="panel"><h2>Lessons</h2><ol class="lesson-list track-list" start="${first}">${(track.intro ? [track.intro, ...track.units] : track.units).map((item, index) => {
        const link = trackLink(key, index + first);
        const visual = trackVisuals[link];
        const activity = visual ?? (trackWalkthroughs[link] ? [link + "-flow", "Animate the walkthrough"] :
          trackLabs[item.lab] ? [link + "-lab", "Step through the lab"] : null);
        return `<li><a href="${link}">${e(item.title)}</a>${progress[link.slice(1)] ? "<small>Read</small>" : ""}
          <p>${e(item.summary)}</p>${activity ? `<p><a href="${e(activity[0])}">${e(activity[1])}</a></p>` : ""}</li>`;
      }).join("")}</ol></section>`;
    return;
  }

  const progressKey = trackLink(key, number).slice(1);
  const lab = trackLabs[current.lab];
  const walkthrough = trackWalkthroughs["#" + progressKey];
  const redisIntro = key === "redis" && number === 0;
  const redisStreams = key === "redis" && current.lab === "redis-streams";
  const kafkaIntro = key === "kafka" && number === 0;
  const kafkaPartitionDemo = key === "kafka" && number === 1;
  const kafkaHardwareDemo = key === "kafka" && current.lab === "kafka-hardware";
  main.innerHTML = `<div class="breadcrumbs"><a href="#${key}">All ${e(track.name)} lessons</a><a href="${overview}">${overviewLabel}</a></div>
    <article class="textbook-chapter"><header class="lesson-heading">
    <p class="lesson-number">${e(track.name)} · ${number === 0 ? "Introduction" : "Lesson " + number + " of " + track.units.length}</p>
    <h1>${e(current.title)}</h1><p>${e(current.summary)}</p></header>
    ${key === "load-balancing" && number === 1 ? '<p><a href="tls-handshake.html">Animate TCP and TLS across the load balancer</a></p><p><a href="tls-handshake.html#load-balancer-visibility">What L4 and L7 can see</a></p>' : ""}
    ${key === "kafka" && [2, 3].includes(number) ? '<p><a href="#kafka-11">Explore the hardware and Linux limits behind Kafka throughput</a></p>' : ""}
    ${kafkaPartitionDemo ? renderKafkaPartitionFlow() + renderKafkaOffsetFlow() + renderKafkaCoordinatorFlow() + renderKafkaResizeFlow() + renderKafkaCutoverFlow() : ""}
    ${key === "redis" && number === 1 ? '<p><a href="#redis-07-flow">See how a radix tree indexes Redis Streams</a></p>' : ""}
    ${redisStreams ? renderRedisRadixFlow() : ""}
    ${redisIntro ? renderRedisScorecardFlow() + renderRedisArchitectureFlow() : ""}
    ${kafkaHardwareDemo ? renderKafkaHardwareFlow() : ""}
    <nav class="panel" aria-label="In this lesson"><h2>In this lesson</h2><ol>
      ${current.sections.map((entry, index) => `<li><a href="#${progressKey}-section-${index + 1}">${e(kafkaIntro ? (kafkaFaqQuestions[index] || entry.title) : entry.title)}</a></li>`).join("")}
    </ol>${walkthrough ? `<p><a href="#${progressKey}-flow">Animate the walkthrough</a></p>` : ""}
    ${lab ? `<p><a href="#${progressKey}-lab">Step through the lab</a></p>` : ""}</nav>
    ${kafkaIntro ? renderKafkaRefresher(progressKey) + '<div class="kafka-faq"><h2>Frequently asked questions</h2>' : ""}
    ${current.sections.map((entry, index) => {
      const paragraphs = entry.paragraphs.map(paragraph => "<p>" + e(paragraph) + "</p>").join("");
      const id = "track-section-" + (index + 1);
      if (kafkaIntro) {
        return `<details class="panel chapter-section kafka-faq-item" id="${id}"
          ${location.hash === "#" + progressKey + "-section-" + (index + 1) ? "open" : ""}>
          <summary>${e(kafkaFaqQuestions[index] || entry.title)}</summary>
          <div class="kafka-faq-answer">${paragraphs}</div></details>`;
      }
      return `<section class="panel chapter-section" id="${id}"><h2>${e(entry.title)}</h2>${paragraphs}</section>`;
    }).join("")}
    ${kafkaIntro ? "</div>" : ""}
    ${walkthrough ? `<section class="panel track-lab" id="track-flow"><h2>Animated walkthrough</h2>
      <div class="stage-controls">
        <button type="button" data-lab-mode>Show all steps</button>
        <button type="button" data-lab-previous>Previous</button>
        <button type="button" data-lab-next>Next step</button>
        <span data-lab-status role="status"></span>
      </div>
      ${walkthrough.map(([title,detail]) => `<div data-lab-step><h3>${e(title)}</h3><p>${e(detail)}</p></div>`).join("")}
    </section>` : ""}
    ${lab ? `<section class="panel track-lab" id="track-lab"><h2>${e(lab.title)}</h2>
      <div class="stage-controls">
        <button type="button" data-lab-mode>Step through the lab</button>
        <button type="button" data-lab-previous hidden>Previous</button>
        <button type="button" data-lab-next hidden>Next step</button>
        <span data-lab-status role="status"></span>
      </div>
      ${lab.steps.map(([heading, body, code]) => `<div data-lab-step><h3>${e(heading)}</h3><p>${e(body)}</p>
        ${code ? "<pre><code>" + e(code) + "</code></pre>" : ""}</div>`).join("")}
      ${lab.files ? `<ul>${lab.files.map(([name, file]) => `<li><a href="${e(file)}">${e(name)}</a></li>`).join("")}</ul>` : ""}
      </section>` : ""}
    <section class="panel"><h2>Work it out</h2><p>${e(current.exercise)}</p>
      <details><summary>Check the answer</summary><p>${e(current.answer)}</p></details>
      <label class="choice"><input id="track-read" type="checkbox" ${progress[progressKey] ? "checked" : ""}> Mark this lesson as read</label>
      <p id="storage-status" role="status"></p></section>
    <section class="panel"><h2>Further reading</h2><h3>Documentation and papers</h3><ul class="readings">
      ${current.sources.map((key) => {
        const [title, url] = trackSources[key];
        return `<li><a href="${e(url)}" target="_blank" rel="noopener">${e(title)}</a></li>`;
      }).join("")}</ul><h3>Local books</h3><ul class="readings">${renderReadings(current.references)}</ul></section>
    <nav class="lesson-nav" aria-label="${e(track.name)} lesson order">
      <a href="${number > first ? trackLink(key, number - 1) : "#" + key}">${number > first ? "← Previous lesson" : "All lessons"}</a>
      <a href="${number < track.units.length ? trackLink(key, number + 1) : "#" + key + "-interview"}">${number < track.units.length ? "Next lesson →" : "Interview practice →"}</a>
    </nav></article>`;

  if (walkthrough) bindTrackSteps(document.getElementById("track-flow"), true, "Animate the walkthrough");
  if (lab) bindTrackSteps(document.getElementById("track-lab"), location.hash === "#" + progressKey + "-lab", "Step through the lab");

  if (redisStreams) {
    bindKafkaPlayback(document.querySelector(".redis-radix-trie"), "redis-radix-trie", redisRadixTrieSteps, 8500);
    bindKafkaPlayback(document.querySelector(".redis-radix-stream"), "redis-radix-stream", redisRadixStreamSteps, 9000);
  }

  if (redisIntro) {
    bindKafkaPlayback(document.querySelector(".redis-intro-demo"), "redis-intro", redisScorecardSteps, 9000);
    bindKafkaPlayback(document.querySelector(".redis-architecture-demo"), "redis-architecture", redisArchitectureSteps, 8500);
  }

  if (kafkaIntro) {
    bindKafkaPlayback(document.querySelector(".kafka-flow"), "kafka-flow", kafkaMatchSteps, 10000);
    bindKafkaPlayback(document.querySelector(".kafka-architecture"), "kafka-architecture", kafkaArchitectureSteps, 10000);
    bindKafkaPlayback(document.querySelector(".kafka-scene"), "kafka-scene", kafkaScorecardSteps, 3000);
  }

  if (kafkaPartitionDemo) {
    bindKafkaPlayback(document.querySelector(".kafka-partition-demo"), "kafka-partition", kafkaPartitionSteps, 9000);
    bindKafkaPlayback(document.querySelector(".kafka-offset-demo"), "kafka-offset", kafkaOffsetSteps, 9500);
    bindKafkaPlayback(document.querySelector(".kafka-coordinator-demo"), "kafka-coordinator", kafkaCoordinatorSteps, 9500);
    bindKafkaPlayback(document.querySelector(".kafka-resize-demo"), "kafka-resize", kafkaResizeSteps, 10000);
    bindKafkaPlayback(document.querySelector(".kafka-cutover-demo"), "kafka-cutover", kafkaCricketCutoverSteps, 8000);
  }

  if (kafkaHardwareDemo) {
    bindKafkaPlayback(document.querySelector(".kafka-hardware-demo"), "kafka-hardware", kafkaHardwareSteps, 8500);
  }

  document.querySelector("#track-read").addEventListener("change", (event) => {
    progress[progressKey] = event.target.checked;
    save();
  });
}
