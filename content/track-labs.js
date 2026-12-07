const trackLabs = {
  "kafka-postgres-scorecard": {
    title: "PostgreSQL lab · Two workers try to save the final scorecard for match 80",
    steps: [
      [
        "Set up the scorecard table",
        "Open two SQL sessions against the same PostgreSQL sandbox database. In session A, run this setup once and commit it so both sessions can see the table. Each match gets one final scorecard row.",
        "CREATE TABLE scorecards_match80_lab (\n    match_id bigint PRIMARY KEY,\n    total_runs integer NOT NULL\n);"
      ],
      [
        "Session A inserts the scorecard for match 80",
        "Leave this transaction open after the insert. A has proposed the row, but it has yet to commit.",
        "BEGIN;\nINSERT INTO scorecards_match80_lab (match_id, total_runs)\nVALUES (80, 186);"
      ],
      [
        "Session B reads, then tries the same insert",
        "In session B, the SELECT should return zero rows. The INSERT should wait for A to end its transaction. While B waits, switch back to A and choose one of the next two branches.",
        "BEGIN ISOLATION LEVEL READ COMMITTED;\nSELECT match_id, total_runs FROM scorecards_match80_lab\nWHERE match_id = 80;\n\nINSERT INTO scorecards_match80_lab (match_id, total_runs)\nVALUES (80, 186)\nON CONFLICT (match_id) DO NOTHING\nRETURNING match_id, total_runs;"
      ],
      [
        "Branch 1 · A commits",
        "Run COMMIT in session A. B’s waiting INSERT finishes with zero rows from RETURNING. In session B, issue a new SELECT and confirm it returns match 80 with 186 runs. Commit B’s transaction. At that point a real worker B can acknowledge its current delivery.",
        "-- Session A\nCOMMIT;\n\n-- Session B, after the waiting INSERT finishes\nSELECT match_id, total_runs FROM scorecards_match80_lab\nWHERE match_id = 80;\nCOMMIT;"
      ],
      [
        "Branch 2 · A rolls back",
        "Repeat the setup of the overlapping inserts with an empty lab table and the same match ID. Run ROLLBACK in session A. B’s waiting INSERT now returns 80 and 186. Commit B’s transaction to save the scorecard, then acknowledge its current delivery.",
        "-- Session A\nROLLBACK;\n\n-- Session B, after RETURNING yields (80, 186)\nCOMMIT;"
      ],
      [
        "Reset between runs",
        "After both sessions have finished their transactions, clear only the row created by this lab in the sandbox database. Run the two insert steps again before trying the other branch.",
        "DELETE FROM scorecards_match80_lab WHERE match_id = 80;"
      ]
    ]
  },
  "rabbit-java": {
    title: "Java lab · Publisher confirms, routing, and redelivery",
    steps: [
      ["Start a local RabbitMQ broker","From the course folder, use JDK 21, Maven, and Docker. The sample credentials are for this loopback workshop. Wait until RabbitMQ startup completes. The example uses an exclusive transient queue to isolate each run.","docker run --rm -d --name course-rabbit -p 127.0.0.1:5672:5672 -e RABBITMQ_DEFAULT_USER=course -e RABBITMQ_DEFAULT_PASS=course-local rabbitmq:4.4\ndocker logs course-rabbit\ncd examples/java-systems\nmvn -version\n$env:COURSE_RABBIT_URI = 'amqp://course:course-local@127.0.0.1:5672/'"],
      ["Drop the channel before acknowledgment","The broker confirms the publish. The first channel closes with one unacknowledged delivery. The next channel receives the same message ID with redelivered=true and acknowledges it on that channel.","mvn compile exec:java \"-Dexec.mainClass=course.labs.RabbitDemo\""],
      ["Make the routing key unroutable","The mandatory return and publisher confirmation can both arrive for the same publish. A publisher that watches only confirmations misses the routing failure. Use docker stop course-rabbit when finished.","mvn compile exec:java \"-Dexec.mainClass=course.labs.RabbitDemo\" \"-Dexec.args=unroutable\""]
    ],
    files: [
      ["RabbitDemo.java","examples/java-systems/src/main/java/course/labs/RabbitDemo.java"],
      ["Maven project","examples/java-systems/pom.xml"]
    ]
  },
  "jms-java": {
    title: "Java lab · Local JMS rollback and Spring JmsTemplate",
    steps: [
      ["Run Artemis in the JVM","Start in the course folder. Maven must use JDK 21. Embedded Artemis runs in memory and uses no broker TCP port. The producer sends one command. A transacted consumer receives it and rolls back.","cd examples/java-systems\nmvn compile exec:java \"-Dexec.mainClass=course.labs.JmsDemo\""],
      ["Read the redelivered command","A new transacted consumer sees the same operationId, JMSRedelivered set, and JMSXDeliveryCount at least two. It commits the receive. This exercises the provider’s local JMS transaction."],
      ["Swap the application API","JmsTemplate uses the supplied Artemis ConnectionFactory to send and receive. The same provider still supplies the broker and destination semantics.","mvn compile exec:java \"-Dexec.mainClass=course.labs.JmsDemo\" \"-Dexec.args=spring\""]
    ],
    files: [
      ["JmsDemo.java","examples/java-systems/src/main/java/course/labs/JmsDemo.java"],
      ["Maven project","examples/java-systems/pom.xml"]
    ]
  },
  "mdb-java": {
    title: "Java lab · Container-managed rollback in a real MDB",
    steps: [
      ["Start the embedded Enterprise Beans container","From the course folder, run with JDK 21 and Maven. Apache TomEE starts an embedded ActiveMQ Classic provider and injects the destination and connection factory. The test includes a bounded wait.","cd examples/java-systems\nmvn \"-Dtest=MdbLabTest\" test"],
      ["Follow the transaction boundary","The MDB sets the container-managed transaction rollback-only on first delivery. The provider delivers the command again. The test checks the redelivery count. The lab isolates message settlement. Add a separately configured database if you want to investigate enlistment across two resources."],
      ["Compare with Spring","Run the Spring mode in the JMS lab. Identify the runtime that invokes the MDB and the object that supplies the connection to JmsTemplate. For a real listener migration, test forced database commit followed by failure before acknowledgment."]
    ],
    files: [
      ["InvoiceMdb.java","examples/java-systems/src/test/java/course/labs/InvoiceMdb.java"],
      ["MdbLabTest.java","examples/java-systems/src/test/java/course/labs/MdbLabTest.java"],
      ["Maven project","examples/java-systems/pom.xml"]
    ]
  },
  "memcached-java": {
    title: "Java lab · Cache-aside over the Memcached text protocol",
    steps: [
      ["Start a loopback cache","From the course folder, use JDK 21, Maven, and Docker. The Java demo opens TCP connections to 127.0.0.1:11211. The UUID in the key ensures a fresh miss for each run.","docker run --rm -d --name course-memcached -p 127.0.0.1:11211:11211 memcached:1.6\ncd examples/java-systems"],
      ["Observe miss → fill → hit","The first read misses, loads a UTF-8 value from the origin fixture and stores it with a 30-second TTL. The second read checks that the value actually came from the cache. Inspect how the code reads a payload by byte count.","mvn compile exec:java \"-Dexec.mainClass=course.labs.MemcachedDemo\""],
      ["Remove the cache from the path","Stop the workshop cache and run outage mode. The program reports cache unavailability and returns the origin fixture. In production check origin headroom and apply a budget across lookups, refill work and queueing.","docker stop course-memcached\nmvn compile exec:java \"-Dexec.mainClass=course.labs.MemcachedDemo\" \"-Dexec.args=outage\""]
    ],
    files: [
      ["MemcachedDemo.java","examples/java-systems/src/main/java/course/labs/MemcachedDemo.java"],
      ["Maven project","examples/java-systems/pom.xml"]
    ]
  },
  "lb-lab": {
    title: "Local Node load balancer lab",
    steps: [
      ["Start the proxy and three backends", "Run this from the system-design-course folder. Open http://127.0.0.1:8767 in your browser. The proxy and backends listen only on loopback.",
        "node examples/load-balancer/demo.mjs"],
      ["Compare rotation and the pre-header retry", "Click Send one GET several times after resetting. Click Fail C before headers. The client should get 200 from a surviving backend. The terminal logs C’s failure and the replacement attempt under the same request."],
      ["Interrupt an existing SSE response", "Click Fail C during SSE. Expect 101 and 102, one reconnect, then 103, 104 and 105. The proxy logs an aborted response and a new GET with Last-Event-ID 102. Use the Network tab to compare the two requests."],
      ["Separate the boundaries", "Describe what the load balancer can recover, and what the shared in-memory fixture stands in for. The demo deliberately omits production policy such as TLS, deployment-aware discovery, and a durable replay store. Use Ctrl+C to end the local lab."]
    ],
    files: [["Load balancer source","examples/load-balancer/demo.mjs"]]
  },
  "kafka-cli": {
    title: "Kafka CLI lab · Read the match feed twice",
    steps: [
      ["Run a disposable Kafka broker",
        "Run in a terminal with Docker. This pin uses the official Kafka 4.4.0 image. The published port is available on localhost. The single broker demonstrates client behavior and cannot demonstrate replica failover.",
        "docker run --rm -d --name course-kafka -p 127.0.0.1:9092:9092 apache/kafka:4.4.0"],
      ["Windows setup with the Kafka binary distribution",
        "If you use the archive from the official quickstart, extract it and run from its root with JDK 21. Copy config/server.properties to config/course-local.properties, set log.dirs to a new absolute directory written with forward slashes, and change listeners to PLAINTEXT://127.0.0.1:9092,CONTROLLER://127.0.0.1:9093. Format only a fresh lab directory. For the commands below, use the corresponding bin/windows/*.bat tool and omit the Docker prefix.",
        "$courseClusterId = (.\\bin\\windows\\kafka-storage.bat random-uuid).Trim()\n" +
        ".\\bin\\windows\\kafka-storage.bat format --standalone -t $courseClusterId -c .\\config\\course-local.properties\n" +
        ".\\bin\\windows\\kafka-server-start.bat .\\config\\course-local.properties"],
      ["Create and inspect the topic", "Wait for broker startup. The match-events topic has seven partitions and one replica in this lab.",
        "docker exec course-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic course.match-events --partitions 7 --replication-factor 1\n" +
        "docker exec course-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic course.match-events"],
      ["Send three keyed events", "Enter the three lines at the producer prompt. The colon separates the key from the value. Stop the producer with Ctrl+C when done.",
        "docker exec -it course-kafka /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic course.match-events --property parse.key=true --property key.separator=:\n\n" +
        "match-80:ball-10.3-dot\nmatch-85:ball-7.1-single\nmatch-80:ball-10.4-four"],
      ["Read without deleting data", "Use a fresh topic for a three-record run. Ball 10.3 and ball 10.4 for match 80 should appear in P1 in that sequence. Match 85 should appear in P0 and can be read before, between, or after the two P1 records. The exact offsets depend on what was already written to each partition.",
        "docker exec course-kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic course.match-events --from-beginning --group course.scorecard-1 --max-messages 3 --timeout-ms 10000 --property print.key=true --property print.partition=true --property print.offset=true"],
      ["Inspect group progress", "The committed offset is per partition. Replace course.scorecard-1 with a fresh group such as course.match-audit-1 in the read command to replay the same three deliveries independently. When finished, docker stop course-kafka removes the disposable container. Keep it running if you are continuing with the later Java labs.",
        "docker exec course-kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group course.scorecard-1"]
    ]
  },
  "kafka-hardware": {
    title: "Lab · Diagnose Audit replay during a live match",
    steps: [
      ["Predict the bottleneck", "Use the match feed’s 30 MB/s input, replication factor 3 and three full-rate groups. Let Audit replay at 120 MB/s including live events. Calculate the total egress, net catch-up rate and catch-up time for 900 GB before inspecting the measurements."],
      ["Collect a Linux baseline", "Run these read-only commands on a Linux Kafka test broker. Use the actual broker PID. If you are studying on Windows, run them in the Linux broker environment. The iostat and pidstat commands are part of sysstat. In a container, compare OS observations with the broker’s cgroup limits and counters. Capture Kafka produce and fetch p99, consumer lag, bytes in and out, and ISR changes for the same time window.",
        "pgrep -af 'kafka.Kafka'\n# Set BROKER_PID to the PID you found.\nawk '/^(MemAvailable|Cached|Dirty|Writeback):/' /proc/meminfo\ncat /proc/sys/vm/max_map_count\nawk '/Max open files/' /proc/$BROKER_PID/limits\nwc -l /proc/$BROKER_PID/maps\niostat -xz 1 10\npidstat -dru -p \"$BROKER_PID\" 1 10"],
      ["Compare live traffic with a bounded replay", "Use a disposable topic and a fresh Audit group. Sustain the same live rate in both runs, with replay disabled for the baseline and enabled for the second run. Use an older retained range for replay and verify whether it actually generates disk reads. Compare live p99, disk await, bytes out, CPU, and Audit’s catch-up rate."],
      ["Inspect the controller quorum separately", "On a test cluster, check which nodes are voters and whether a healthy majority has caught up. Use the replication view alongside quorum status to compare the high watermark, voter end offsets, lag and catch-up timestamps. This step only inspects metadata.",
        "bin/kafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --status\nbin/kafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --replication"],
      ["Work the supplied incident without a broker", "In this illustrative snapshot, the baseline has produce p99 12 ms, disk read await 2 ms, CPU 45%, and NIC egress 36% of sustainable throughput. During Audit replay they become 82 ms, 18 ms, 53%, and 54%, while dirty pages rise. Cap replay and predict which numbers should move first if storage contention drives the latency. Then explain what you would investigate if disk latency stayed low while p99 remained high."]
    ]
  },
  "kafka-java": {
    title: "Java Kafka replay lab",
    steps: [
      ["Set up the broker and Java client",
        "Start the broker from the Kafka CLI setup. This later lab uses its own course.orders topic. Create it with the same topic command using course.orders and three partitions. Use Maven with JAVA_HOME set to JDK 21. Confirm with mvn -version and run these commands from examples/kafka-java. Source files and build configuration are linked below.",
        "mvn compile exec:java '-Dexec.args=produce'\nmvn compile exec:java '-Dexec.args=consume'"],
      ["Reproduce an uncertain side effect",
        "The crash group is independent from the ordinary group. The crash mode prints one record and exits before committing any offset. The restart mode uses the same group and should print that record again. Printing is the side effect in this lab.",
        "mvn compile exec:java '-Dexec.args=crash'\nmvn compile exec:java '-Dexec.args=resume'"],
      ["Inspect the commit",
        "The consumer commits the next offset after the last processed record for each partition. Re-run resume after a successful run to see that the group continues from the saved position. A 10-second quiet period stops the demo consumer.",
        "docker exec course-kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group course.java.replay"]
    ],
    files: [["KafkaDemo.java","examples/kafka-java/src/main/java/KafkaDemo.java"],["pom.xml","examples/kafka-java/pom.xml"]]
  },
  "kafka-transaction": {
    title: "Compare committed and aborted Kafka transactions",
    steps: [
      ["Publish one aborted record and one committed record", "Use the single-broker Docker lab or a development broker, with course.orders created. Run Maven from examples/kafka-java with JDK 21.",
        "mvn compile exec:java '-Dexec.args=transaction'"],
      ["Compare two independent readers", "Use distinct fresh group IDs each time you repeat these commands. The console consumer ends after its idle timeout. The read_uncommitted reader includes aborted-demo. The read_committed reader includes committed-demo and hides aborted-demo. The Java example demonstrates output visibility; the lesson explains atomic input-offset commits.",
        "docker exec course-kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic course.orders --from-beginning --group course.tx.raw-1 --isolation-level read_uncommitted --timeout-ms 5000\n" +
        "docker exec course-kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic course.orders --from-beginning --group course.tx.committed-1 --isolation-level read_committed --timeout-ms 5000"]
    ],
    files: [["KafkaDemo.java","examples/kafka-java/src/main/java/KafkaDemo.java"],["pom.xml","examples/kafka-java/pom.xml"]]
  },
  "redis-basics": {
    title: "Redis data types and transactions lab",
    steps: [
      ["Start Redis and open redis-cli",
        "Run Docker locally. The lab exposes plaintext Redis only on loopback. AOF is enabled for demonstration. Stopping this disposable container removes its dataset. Use that only when you are finished with the lab.",
        "docker run --rm -d --name course-redis -p 127.0.0.1:6379:6379 redis:8.2 redis-server --appendonly yes\n" +
        "docker exec -it course-redis redis-cli"],
      ["Exercise TTLs and collections",
        "Run in redis-cli. Repeat TTL after a delay and observe expiration. The ordered range returns the higher score first.",
        "SET course:catalog:42 ready EX 30\nGET course:catalog:42\nTTL course:catalog:42\nHSET course:job:42 percent 60 state running\nHGETALL course:job:42\nZADD course:scores 100 alice 120 bob\nZRANGE course:scores 0 1 REV WITHSCORES"],
      ["Observe optimistic concurrency",
        "Run WATCH, MULTI and the queued SET in terminal A, then SET in terminal B before terminal A executes EXEC. The EXEC result in A is null because the watched value changed.",
        "A > WATCH course:inventory\nA > MULTI\nA > SET course:inventory 4\nB > SET course:inventory 3\nA > EXEC"],
      ["Update a quota and TTL atomically",
        "Run in redis-cli. The script increments the counter and applies expiry when it is first created. Use a fresh window-scoped key when repeating the experiment.",
        "EVAL 'local n=redis.call(\"INCR\",KEYS[1]); if n==1 then redis.call(\"EXPIRE\",KEYS[1],ARGV[1]) end; return n' 1 course:quota:tenant42:window7 60\nTTL course:quota:tenant42:window7"]
    ]
  },
  "redis-pubsub": {
    title: "Redis Pub/Sub disconnect lab",
    steps: [
      ["Subscribe in terminal A",
        "Use the Redis container from the data types lab. A subscription listens only while this client remains connected.",
        "docker exec -it course-redis redis-cli SUBSCRIBE course:job:42"],
      ["Publish in terminal B",
        "The first publish can reach the subscriber. Stop terminal A with Ctrl+C before sending the second publish. The returned integer counts currently reached subscribers.",
        "docker exec course-redis redis-cli PUBLISH course:job:42 102\n" +
        "docker exec course-redis redis-cli PUBLISH course:job:42 103"],
      ["Reconnect and publish again",
        "Start terminal A again, then publish 104 in B. Observe 104. No command on the Pub/Sub channel replays 103.",
        "docker exec course-redis redis-cli PUBLISH course:job:42 104"]
    ]
  },
  "redis-streams": {
    title: "Redis Streams pending-work lab",
    steps: [
      ["Append records and start a group",
        "Use redis-cli on the local lab instance. These explicit IDs make the result predictable. Use a fresh stream key or a fresh container if repeating the entire lab.",
        "XADD course:history 1-0 percent 40\nXADD course:history 2-0 percent 60\nXGROUP CREATE course:history course.workers 0\nXREADGROUP GROUP course.workers alice COUNT 1 STREAMS course:history >"],
      ["Simulate Alice losing her acknowledgment",
        "Alice received 1-0. Skip XACK. Inspect the pending list, then reclaim as Bob after five seconds. The first returned element of XAUTOCLAIM is the cursor for the next scan.",
        "XPENDING course:history course.workers\nXAUTOCLAIM course:history course.workers bob 5000 0-0 COUNT 10\nXACK course:history course.workers 1-0"],
      ["Read history separately from the worker group",
        "History readers can still see both entries after the worker acknowledges 1-0. XREAD from 1-0 returns only newer entries. A repeat of the delivery needs a deduplicating sink.",
        "XRANGE course:history - +\nXREAD STREAMS course:history 1-0\nXPENDING course:history course.workers"]
    ]
  },
  "bridge": {
    title: "SSE failover design lab",
    steps: [
      ["Set the requirements", "Use job 42 with progress revisions 102 through 105. Produce 103 while a browser is offline. Compare a Pub/Sub-only design, a retained per-job Redis stream and a Kafka source plus per-job projection."],
      ["Simulate server C disappearing", "Record A through E as gateway instances. Let C emit revision 102, then fail it. Have D accept the reconnect with Last-Event-ID: 102 and recover using each candidate design."],
      ["Check your design", "State what happens if history has expired, 103 arrived twice, 104 is written during replay, or the worker also failed. The answer should identify a recovery source, avoid a history/live gap, and separate reconnecting the stream from retrying the original job."]
    ]
  }
};
