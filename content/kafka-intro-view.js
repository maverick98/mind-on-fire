
const kafkaFaqQuestions = [
  "What problem does Kafka solve?",
  "When is the database enough?",
  "When is a RabbitMQ queue enough?",
  "When does Kafka earn its keep?",
  "Why did LinkedIn build Kafka?",
  "What is the difference between catch-up, redelivery, and replay?",
  "When are RabbitMQ Streams enough?",
  "When did these capabilities arrive?",
  "What happens if the invoice worker crashes?",
  "How can two workers run and still save one invoice?",
  "Why does PostgreSQL make the second insert wait?",
  "How did JMS and J2EE handle order 42?",
  "How do RabbitMQ Streams and Kafka Streams join a payment and a refund?"
];

const kafkaInvoiceSteps = [
  { x: 310, y: 112, node: "broker", title: "Kafka holds the job",
    detail: "Orders submits a job to generate invoice 42. Workers A and B share the work." },
  { x: 112, y: 112, node: "a", title: "Worker A acquires the job",
    detail: "A holds the Kafka record temporarily and starts generating the invoice." },
  { x: 310, y: 225, node: "db", saved: true, title: "The invoice is saved",
    detail: "A commits invoice 42 in the database, then crashes before Kafka receives its acknowledgment." },
  { x: 508, y: 112, node: "b", saved: true, title: "Kafka gives the job to B",
    detail: "A’s acquisition lock expires. B receives the job and finds the invoice that A already saved." },
  { x: 310, y: 112, node: "broker", saved: true, title: "Worker B acknowledges",
    detail: "After verifying the existing invoice, B acknowledges its delivery. The share group has finished the job." }
];

function renderKafkaRefresher(progressKey) {
  const node = (x, y, label, shape) => [
    '<g class="kafka-scene-node kafka-scene-' + shape + '" transform="translate(' + x + ' ' + y + ')">',
    '<path class="kafka-scene-shadow" d="M-58 14h114l17 19H-42z"/>',
    '<path class="kafka-scene-side" d="M-68 1l14 18h120l-14-18z"/>',
    '<path class="kafka-scene-face" d="M-64-12h111l17 17H-47z"/>',
    '<text text-anchor="middle" y="47">' + label + '</text>',
    '</g>'
  ].join("");

  return [
    '<section class="panel kafka-refresher" aria-labelledby="kafka-refresher-title">',
    '<h2 id="kafka-refresher-title">Why Kafka in one minute</h2>',
    '<p>Order 42 is paid once. Inventory needs the event now, Audit catches up later, and Fraud may need it next week. Kafka keeps a shared history so each application can read it on its own schedule, within retention.</p>',
    '<dl class="kafka-refresher-choices">',
    '<div><dt>Database</dt><dd>What is the current order status?</dd></div>',
    '<div><dt>Work queue</dt><dd>Who will generate the invoice?</dd></div>',
    '<div><dt>Retained log</dt><dd>Who needs to read or replay the payment history?</dd></div>',
    '</dl>',
    '<p class="kafka-refresher-links"><a href="#' + progressKey + '-flow">Order walkthrough</a><a href="#' + progressKey + '-architecture">Cluster architecture</a><a href="#' + progressKey + '-section-1">Open the FAQ</a><a href="#' + progressKey + '-lab">PostgreSQL lab</a></p>',
    '</section>',
    renderKafkaOrderFlow(),
    renderKafkaArchitecture(),
    '<section class="panel kafka-scene" aria-labelledby="kafka-scene-title">',
    '<h2 id="kafka-scene-title">Order 42 · A crash between commit and acknowledgment</h2>',
    '<svg class="kafka-scene-diagram" viewBox="0 0 620 280" aria-hidden="true" focusable="false">',
    '<path class="kafka-scene-edge" d="M112 112H508M112 112L310 225L508 112"/>',
    node(112,112,"Worker A","a"), node(310,112,"Kafka","broker"), node(508,112,"Worker B","b"), node(310,225,"Database","db"),
    '<g class="kafka-scene-token" id="kafka-scene-token"><rect x="-23" y="-44" width="46" height="29" rx="4"/><text text-anchor="middle" y="-25">42</text></g>',
    '<text class="kafka-scene-saved" x="310" y="172" text-anchor="middle">INVOICE SAVED</text>',
    '</svg>',
    renderKafkaPlayback("kafka-scene"),
    '</section>'
  ].join("");
}

function renderKafkaPlayback(prefix) {
  return `<div class="kafka-scene-caption" role="status" aria-live="polite">
    <p class="kafka-scene-count" id="${prefix}-count"></p><h3 id="${prefix}-step"></h3><p id="${prefix}-detail"></p>
    </div><div class="stage-controls">
    <button type="button" id="${prefix}-prev">Previous</button>
    <button type="button" id="${prefix}-next">Next step</button>
    <button type="button" class="kafka-scene-play" id="${prefix}-play">Play animation</button></div>`;
}

function bindKafkaPlayback(scene, prefix, steps, interval) {
  const get = id => scene.querySelector("#" + prefix + "-" + id);
  const previous = get("prev"), next = get("next"), play = get("play");
  let index = 0;
  let timer;

  function render() {
    const step = steps[index];
    scene.dataset.step = String(index + 1);
    scene.dataset.node = step.node;
    scene.dataset.saved = String(Boolean(step.saved));
    get("token").style.transform = "translate(" + step.x + "px, " + step.y + "px)";
    get("count").textContent = "Step " + (index + 1) + " of " + steps.length;
    get("step").textContent = step.title;
    get("detail").textContent = step.detail;
    previous.disabled = index === 0;
    next.disabled = index === steps.length - 1;
  }

  function pause() {
    clearTimeout(timer);
    timer = undefined;
    play.textContent = index === steps.length - 1 ? "Replay animation" : "Play animation";
  }

  function advance() {
    timer = setTimeout(() => {
      if (!scene.isConnected) return;
      index++;
      render();
      if (index < steps.length - 1) advance();
      else pause();
    }, interval);
  }

  previous.onclick = () => { index--; pause(); render(); };
  next.onclick = () => { index++; pause(); render(); };
  play.onclick = () => {
    if (timer) return pause();
    if (index === steps.length - 1) { index = 0; render(); }
    play.textContent = "Pause animation";
    advance();
  };
  render();
  return nextSteps => {
    steps = nextSteps;
    index = 0;
    pause();
    render();
  };
}

const kafkaOrderSteps = [
  { x: 310, y: 76, node: "producer", title: "Record · what happened?",
    detail: "Orders publishes OrderPlaced, then OrderPaid for order 42. Each record carries one event and a key, order-42. Keeping both events lets readers see what changed, even after the order’s current status is paid." },
  { x: 310, y: 112, node: "topic", title: "Topic · where should readers look?",
    detail: "The producer sends the records to the orders topic. A topic is a name shared by writers and readers. Inventory and Audit can find order events there without the Orders service knowing which applications subscribe." },
  { x: 195, y: 202, node: "partition", title: "Partition · where can work run in parallel?",
    detail: "A topic is split into ordered logs called partitions. OrderPlaced lands in partition 1 first. With stable key routing, OrderPaid follows in the same partition because both records use order-42. Other orders can go to partition 0 and be processed in parallel. Kafka orders each partition independently." },
  { x: 360, y: 202, node: "offset", title: "Offset · where do I resume?",
    detail: "OrderPaid lands after OrderPlaced. Kafka gives them positions 24 and 25 in partition 1. Offset 25 in partition 0 identifies a different record. After handling 25, a group can save 26 as its next position and resume there after a restart. Each group keeps a position for each partition." },
  { x: 82, y: 309, node: "inventory", title: "Inventory reads now",
    detail: "Inventory reads OrderPaid and updates its stock projection. It saves its own next position. The payment record stays in the log for other applications to read." },
  { x: 234, y: 309, node: "audit", title: "Audit catches up after an outage",
    detail: "Audit comes back online at 10:20. Its group resumes from its own saved position and reads the same OrderPaid record that Inventory already processed." },
  { x: 386, y: 309, node: "analytics", title: "Analytics reads in bulk",
    detail: "Analytics reads the day’s placed and paid events overnight. If a calculation turns out to be wrong, its group can rewind and run the corrected calculation on the retained events." },
  { x: 538, y: 309, node: "fraud", title: "Fraud joins next week",
    detail: "Fraud starts a new group at an earlier position and tests a new rule against order 42. This works while the events are still retained. Kafka earns its keep when independent readers need the same live feed and history often enough to justify operating the log." }
];

function renderKafkaOrderFlow() {
  const reader = (x, label) => [
    '<g class="kafka-flow-reader kafka-flow-' + label.toLowerCase() + '" transform="translate(' + x + ' 349)">',
    '<path class="kafka-flow-extrusion" d="M-62-12h116l9 9v41H-53l-9-9z"/>',
    '<rect x="-62" y="-12" width="116" height="41" rx="5"/>',
    '<text x="-4" y="14" text-anchor="middle">' + label + '</text></g>'
  ].join("");

  return [
    '<section id="track-flow" class="panel kafka-flow" aria-labelledby="kafka-flow-title">',
    '<h2 id="kafka-flow-title">How Kafka works · Order 42 from placed to paid</h2>',
    '<svg class="kafka-scene-diagram kafka-flow-diagram" viewBox="0 0 620 398" aria-hidden="true" focusable="false">',
    '<g class="kafka-flow-producer"><path class="kafka-flow-extrusion" d="M194 19h228l10 9v46H204l-10-9z"/>',
    '<rect x="194" y="19" width="228" height="46" rx="7"/><text x="308" y="49" text-anchor="middle">Orders service</text></g>',
    '<path class="kafka-flow-wire" d="M310 76v20M310 274v23M82 331v-34h456v34M234 297v34M386 297v34"/>',
    '<path class="kafka-flow-extrusion" d="M28 98h551l13 12v168H41l-13-12z"/>',
    '<rect class="kafka-flow-topic" x="28" y="98" width="551" height="168" rx="10"/>',
    '<text class="kafka-flow-topic-label" x="49" y="132">orders topic</text>',
    '<rect class="kafka-flow-partition" x="49" y="144" width="506" height="42" rx="5"/>',
    '<rect class="kafka-flow-partition kafka-flow-p1" x="49" y="201" width="506" height="47" rx="5"/>',
    '<text class="kafka-flow-lane" x="63" y="171">P0</text><text class="kafka-flow-other" x="132" y="171">Other orders</text>',
    '<text class="kafka-flow-lane" x="63" y="231">P1</text>',
    '<g class="kafka-flow-records"><rect x="118" y="208" width="154" height="33" rx="4"/><text x="130" y="230">Placed</text>',
    '<text class="kafka-flow-offset" x="233" y="230">24</text>',
    '<g class="kafka-flow-later"><rect x="283" y="208" width="154" height="33" rx="4"/><text x="295" y="230">Paid</text>',
    '<text class="kafka-flow-offset" x="398" y="230">25</text></g></g>',
    reader(82,"Inventory"), reader(234,"Audit"), reader(386,"Analytics"), reader(538,"Fraud"),
    '<g class="kafka-scene-token kafka-flow-token" id="kafka-flow-token"><rect x="-20" y="-12" width="40" height="25" rx="5"/>',
    '<text text-anchor="middle" y="6">42</text></g></svg>',
    '<p class="kafka-flow-key">P0 and P1 are partition numbers. Reading the events in P1 leaves them available until Kafka’s cleanup policy removes them.</p>',
    renderKafkaPlayback("kafka-flow"),
    '<dl class="kafka-flow-glossary">',
    '<div><dt>Record</dt><dd>One stored event, such as OrderPaid.</dd></div>',
    '<div><dt>Topic</dt><dd>The name writers and readers use to find a stream.</dd></div>',
    '<div><dt>Partition</dt><dd>One ordered slice of a topic. Slices allow parallel work.</dd></div>',
    '<div><dt>Offset</dt><dd>A record’s position within its partition. Readers use positions to resume or replay.</dd></div>',
    '</dl></section>'
  ].join("");
}


const kafkaArchitectureSteps = [
  { x: 102, y: 99, node: "bootstrap", title: "Bootstrap · find the cluster",
    detail: "The Orders producer opens a connection to a bootstrap broker, B in this example. B returns metadata about the orders topic and its partition leaders. Bootstrap addresses provide a way in. The client then connects to the broker that leads the partition it needs." },
  { x: 477, y: 101, node: "metadata", title: "KRaft controllers · coordinate the brokers",
    detail: "The controller quorum maintains cluster metadata, including which broker leads partition 1. An active controller coordinates changes. For three controllers, a quorum needs two. That metadata quorum is separate from the brokers that store and serve the records. The producer gets its routing information from brokers and sends its data to a broker." },
  { x: 101, y: 177, node: "append", title: "Leader · append OrderPaid",
    detail: "The producer routes order-42 to partition 1 and sends OrderPaid to its leader on broker A. A appends the record to that partition and assigns offset 25. Each partition has its own leader and offsets." },
  { x: 399, y: 226, node: "replication", title: "Followers · keep copies for recovery",
    detail: "Brokers B and C fetch the leader’s records and copy them into their replica logs. Here all three replicas are in sync. With acks=all, the producer waits for all current in-sync replicas to replicate the write. The minimum in-sync replica setting controls how small that set may be for the write to succeed." },
  { x: 310, y: 321, node: "fetch", title: "Consumers · fetch and checkpoint",
    detail: "Inventory fetches from its assigned partition, handles offset 25, and commits 26 as its next position. Audit has an independent group checkpoint. This commit records reading progress. The Orders database still owns the order’s paid status." },
  { x: 102, y: 177, node: "failure", title: "Broker A fails · choose an eligible replica",
    detail: "The active controller coordinates a leader change. If broker B is an eligible in-sync replica, it can become the new leader of partition 1. Producers and consumers refresh metadata and reconnect. Other partitions can have different leaders and continue independently." },
  { x: 310, y: 177, node: "recovery", title: "Broker B leads · keep the same log position",
    detail: "The partition keeps its identity and surviving record offsets. Clients send new requests to broker B. A restarted Inventory consumer can resume from its committed position if that history is available. Replication handles a broker loss. Retention and group checkpoints support recovery and replay for readers." }
];

function renderKafkaArchitecture() {
  const broker = (x, name, before, after, role) => [
    '<g class="kafka-arch-broker kafka-arch-' + role + '" transform="translate(' + x + ' 204)">',
    '<path class="kafka-arch-extrusion" d="M-73-16h134l13 11v62H-60l-13-11z"/>',
    '<rect x="-73" y="-16" width="134" height="62" rx="5"/>',
    '<text x="-6" y="9" text-anchor="middle">Broker ' + name + '</text>',
    '<text class="kafka-arch-role-before" x="-6" y="33" text-anchor="middle">' + before + '</text>',
    '<text class="kafka-arch-role-after" x="-6" y="33" text-anchor="middle">' + after + '</text></g>'
  ].join("");

  return [
    '<section id="track-architecture" class="panel kafka-architecture" aria-labelledby="kafka-architecture-title">',
    '<h2 id="kafka-architecture-title">Inside a Kafka cluster · From publish to broker failover</h2>',
    '<svg class="kafka-scene-diagram kafka-architecture-diagram" viewBox="0 0 620 388" aria-hidden="true" focusable="false">',
    '<g class="kafka-arch-producer"><path class="kafka-arch-extrusion" d="M31 32h152l11 10v49H42L31 81z"/>',
    '<rect x="31" y="32" width="152" height="49" rx="5"/><text x="107" y="63" text-anchor="middle">Producer</text></g>',
    '<g class="kafka-arch-metadata"><path class="kafka-arch-extrusion" d="M370 25h209l12 10v59H382L370 84z"/>',
    '<rect x="370" y="25" width="209" height="59" rx="5"/><text x="475" y="53" text-anchor="middle">KRaft quorum</text>',
    '<text class="kafka-arch-sub" x="475" y="75" text-anchor="middle">Cluster metadata</text></g>',
    '<path class="kafka-arch-wire kafka-arch-bootstrap-wire" d="M107 91v38h203v57"/>',
    '<path class="kafka-arch-wire kafka-arch-publish-wire" d="M107 91v95"/>',
    '<path class="kafka-arch-wire kafka-arch-metadata-wire" d="M475 94v63H107M310 157v29M520 157v29"/>',
    '<path class="kafka-arch-wire kafka-arch-replica-wire" d="M112 249v25h408v-25M310 249v25"/>',
    '<path class="kafka-arch-wire kafka-arch-consumer-wire" d="M310 321v-25H107v-22M310 296v-22"/>',
    broker(107,"A","P1 leader","offline","old-leader"),
    broker(310,"B","P1 follower","P1 leader","new-leader"),
    broker(520,"C","P1 follower","P1 follower","follower"),
    '<g class="kafka-arch-consumer"><path class="kafka-arch-extrusion" d="M204 321h212l12 10v46H216l-12-10z"/>',
    '<rect x="204" y="321" width="212" height="46" rx="5"/><text x="310" y="350" text-anchor="middle">Consumer groups</text></g>',
    '<g class="kafka-scene-token kafka-flow-token" id="kafka-architecture-token"><rect x="-20" y="-12" width="40" height="25" rx="5"/>',
    '<text text-anchor="middle" y="6">42</text></g></svg>',
    '<p class="kafka-flow-key">The broker roles shown are for the orders topic’s partition 1. The diagram follows one record through a cluster with three replicas.</p>',
    renderKafkaPlayback("kafka-architecture"),
    '<p class="kafka-refresher-links"><a href="#kafka-03">Go deeper into KRaft, replication, and broker failure</a></p>',
    '</section>'
  ].join("");
}


const kafkaPartitionSteps = [
  { x: 312, y: 92, node: "single", title: "One partition · one ordered line",
    detail: "All orders share one log. Its leader handles every append. Within the Inventory consumer group, only worker A can own this partition. Workers B and C are idle even though more orders are waiting." },
  { x: 282, y: 133, node: "parallel", title: "Three partitions · unrelated orders can run in parallel",
    detail: "Now orders 87, 42, and 93 land in partitions 0, 1, and 2. Inventory workers A, B, and C can each read one partition at the same time. The partitions can also have leaders on different brokers." },
  { x: 399, y: 133, node: "sequence", title: "One order · placed before paid",
    detail: "With stable routing by order ID, both events with key order-42 land in partition 1. OrderPlaced is appended before OrderPaid, and worker B reads that partition in the same sequence. Orders 87 and 93 can proceed independently. There is no topic-wide order across the three partitions." },
  { x: 487, y: 133, node: "groups", title: "Separate groups · Inventory and Audit each get a read",
    detail: "The three Inventory workers split the partitions. Audit uses a separate consumer group, so it can read all three partitions from its own positions. Adding Inventory workers divides work within Inventory. Adding the Audit group creates another independent reader of the topic." }
];

function renderKafkaPartitionFlow() {
  const record = (x, y, label, kind = "") =>
    '<g class="kafka-partition-record ' + kind + '" transform="translate(' + x + ' ' + y + ')">' +
      '<rect width="102" height="30" rx="4"/><text x="51" y="21" text-anchor="middle">' + label + '</text></g>';
  const lane = (number, y, order, worker) => [
    '<g class="kafka-partition-lane kafka-partition-lane-' + number + '">',
    '<path class="kafka-flow-extrusion" d="M24 ' + y + 'h552l15 12v58H39l-15-12z"/>',
    '<rect class="kafka-partition-band" x="24" y="' + y + '" width="552" height="58" rx="7"/>',
    '<text x="40" y="' + (y + 36) + '">P' + number + '</text>',
    '<text class="kafka-partition-order" x="91" y="' + (y + 36) + '">Order ' + order + '</text>',
    record(222, y + 14, "Placed"),
    record(338, y + 14, "Paid", number === 1 ? "kafka-partition-paid-42" : ""),
    '<path class="kafka-flow-wire" d="M447 ' + (y + 31) + 'h26"/>',
    '<text class="kafka-partition-owner" x="482" y="' + (y + 36) + '">Worker ' + worker + '</text></g>'
  ].join("");

  return [
    '<section id="track-flow" class="panel kafka-partition-demo" aria-labelledby="kafka-partition-title">',
    '<h2 id="kafka-partition-title">Why split the orders topic?</h2>',
    '<svg class="kafka-scene-diagram kafka-partition-diagram" viewBox="0 0 620 300" aria-hidden="true" focusable="false">',
    '<g class="kafka-partition-single"><text x="25" y="44">Orders topic · 1 partition</text>',
    '<path class="kafka-flow-extrusion" d="M24 74h552l15 12v94H39l-15-12z"/>',
    '<rect class="kafka-partition-band" x="24" y="74" width="552" height="94" rx="7"/>',
    '<text x="40" y="109">Partition 0</text>',
    record(42, 126, "87 placed"), record(154, 126, "42 placed"),
    record(266, 126, "93 placed"), record(378, 126, "42 paid"),
    '<text x="40" y="222">Inventory A reads P0</text>',
    '<text class="kafka-partition-muted" x="40" y="256">Workers B and C are idle</text></g>',
    '<g class="kafka-partition-split"><text x="25" y="34">Orders topic · 3 partitions</text>',
    lane(0,49,87,"A"), lane(1,126,42,"B"), lane(2,203,93,"C"),
    '<text class="kafka-partition-audit" x="29" y="284">Audit can read P0, P1, and P2 independently</text></g>',
    '<g class="kafka-scene-token" id="kafka-partition-token"><rect x="-21" y="-11" width="42" height="26" rx="5"/>',
    '<text text-anchor="middle" y="8">42</text></g></svg>',
    renderKafkaPlayback("kafka-partition"),
    '<p class="kafka-refresher-links"><a href="#kafka-01-resize">See what changes when you add partitions</a></p>',
    '</section>'
  ].join("");
}


const kafkaResizeSteps = [
  { x: 286, y: 157, node: "seven", title: "Seven partitions · order 42 maps to P1",
    detail: "The producer serializes order-42 to UTF-8 and hashes those bytes. Kafka’s Java partitioner gets 501,153,024 after making the hash nonnegative. The remainder after dividing by seven is 1, so OrderPlaced and OrderPaid are appended to partition 1." },
  { x: 480, y: 149, node: "nine", title: "Nine partitions · the same hash now maps to P3",
    detail: "The producer refreshes its metadata and sees nine partitions. The key bytes and hash are the same. The new divisor makes the remainder 3. Partition 3 already existed when the topic had seven partitions. The producer is just choosing a different destination for its next send." },
  { x: 310, y: 239, node: "append", title: "The new refund goes to P3",
    detail: "The producer sends OrderRefunded with the same order-42 key. It now goes to partition 3. OrderPlaced and OrderPaid stay in partition 1 with their original offsets." },
  { x: 480, y: 239, node: "replay", title: "Old and new events now have separate reading positions",
    detail: "A HashMap redistributes existing entries across its buckets when it resizes. Kafka preserves the old log entries. Inventory can read the refund from partition 3 before it catches up to the payment in partition 1. If that sequence matters, plan a cutover or keep a stable routing map for existing orders." }
];

function renderKafkaResizeFlow() {
  return [
    '<section id="track-resize" class="panel kafka-resize-demo" aria-labelledby="kafka-resize-title">',
    '<h2 id="kafka-resize-title">What happens to order 42 when partitions grow from 7 to 9?</h2>',
    '<svg class="kafka-scene-diagram kafka-resize-diagram" viewBox="0 0 620 320" aria-hidden="true" focusable="false">',
    '<path class="kafka-flow-extrusion" d="M29 22h548l13 10v55H42L29 77z"/>',
    '<rect class="kafka-resize-input" x="29" y="22" width="548" height="55" rx="7"/>',
    '<text x="48" y="56">Key · order-42</text><path class="kafka-flow-wire" d="M234 49h39"/>',
    '<text class="kafka-resize-hash" x="289" y="56">Hash · 501,153,024</text>',
    '<path class="kafka-flow-wire" d="M306 88v12"/>',
    '<path class="kafka-flow-wire kafka-resize-wire-seven" d="M306 140v25"/>',
    '<path class="kafka-flow-wire kafka-resize-wire-nine" d="M551 140h50v115h-24"/>',
    '<rect class="kafka-resize-formula" x="29" y="100" width="548" height="40" rx="5"/>',
    '<text class="kafka-resize-seven" x="49" y="127">7 partitions · 501153024 % 7 = 1</text>',
    '<text class="kafka-resize-nine" x="49" y="127">9 partitions · 501153024 % 9 = 3</text>',
    '<path class="kafka-flow-extrusion" d="M29 165h548l13 10v61H42l-13-11zM29 244h548l13 10v61H42l-13-11z"/>',
    '<rect class="kafka-resize-p1" x="29" y="165" width="548" height="60" rx="7"/>',
    '<rect class="kafka-resize-p3" x="29" y="244" width="548" height="60" rx="7"/>',
    '<text x="48" y="202">P1</text><text x="48" y="281">P3</text>',
    '<g class="kafka-resize-existing"><rect x="108" y="177" width="180" height="36" rx="5"/><text x="122" y="202">42 placed</text>',
    '<rect x="306" y="177" width="180" height="36" rx="5"/><text x="320" y="202">42 paid</text></g>',
    '<text class="kafka-resize-empty" x="118" y="281">No order-42 records</text>',
    '<g class="kafka-resize-refund"><rect x="108" y="256" width="220" height="36" rx="5"/><text x="122" y="281">42 refunded</text></g>',
    '<g class="kafka-scene-token" id="kafka-resize-token"><rect x="-21" y="-12" width="42" height="26" rx="5"/>',
    '<text text-anchor="middle" y="7">42</text></g></svg>',
    '<p class="kafka-flow-key">The diagram shows partitions 1 and 3. The producer chooses a partition for each new send.</p>',
    renderKafkaPlayback("kafka-resize"),
    '<p class="kafka-refresher-links"><a href="#kafka-01-cutover">See how a cutover preserves order</a></p>',
    '</section>'
  ].join("");
}


const kafkaCutoverSteps = [
  { x: 152, y: 24, node: "payment", title: "The payment is in P1",
    detail: "Kafka already has OrderPaid for order 42 in partition 1. Inventory still needs to apply it." },
  { x: 152, y: 151, node: "hold", title: "Orders holds the refund",
    detail: "During the switch from 7 to 9 partitions, Orders keeps OrderRefunded waiting to be published. There is no refund in P3 yet." },
  { x: 467, y: 24, node: "saved", saved: true, title: "Inventory saves the payment",
    detail: "Inventory applies OrderPaid from P1 and saves the result. Orders waits for that confirmation. The refund is still on hold." },
  { x: 467, y: 151, node: "publish", saved: true, title: "Orders publishes the refund to P3",
    detail: "After Inventory has finished the payment, Orders releases the refund. The producer sees 9 partitions and routes the new OrderRefunded record to P3. Inventory can now process it." }
];

const kafkaCricketCutoverSteps = [
  { x: 152, y: 24, node: "payment", title: "The delivery was recorded as four runs",
    detail: "In match 80, the scoring feed records four runs off ball 10.4. That entry is in P1. The scorecard service still needs to apply it." },
  { x: 152, y: 151, node: "hold", title: "Hold the correction",
    detail: "The scorer corrects the delivery from four runs to two. The topic is changing from 7 to 9 partitions, so the publisher keeps the correction waiting." },
  { x: 467, y: 24, node: "saved", saved: true, title: "The scorecard saves the original entry",
    detail: "The scorecard applies the four-run entry from P1 and saves it. The publisher waits for confirmation that this happened. The correction is still on hold." },
  { x: 467, y: 151, node: "publish", saved: true, title: "Publish the correction to P3",
    detail: "The publisher sends the correction on the new route. The scorecard can change that delivery from four runs to two because the original entry has already been applied." }
];

function renderKafkaCutoverFlow() {
  const labels = {
    cricket: ["P1 · Delivery", "Ball 10.4 · Four runs", "Scorecard", "Delivery pending", "Four runs saved",
      "Scoring feed", "Publishes corrections", "Correction on hold", "Correction released", "P3 · Correction", "Change to two runs"],
    order: ["P1 · Payment", "OrderPaid(42)", "Inventory", "Payment pending", "Payment saved",
      "Orders", "Refund publisher", "Refund 42 on hold", "Refund released", "P3 · Refund", "OrderRefunded(42)"]
  };
  const text = (value, kind = "") => `<text class="kafka-cutover-secondary ${kind}" x="16" y="61">${value}</text>`;
  const node = (x, y, label, kind, content) => `<g class="kafka-cutover-node kafka-cutover-${kind}" transform="translate(${x} ${y})">
    <path class="kafka-flow-extrusion" d="M0 0h235l12 11v84H12L0 84z"/>
    <rect class="kafka-cutover-face" width="235" height="84" rx="7"/>
    <text x="16" y="31">${label}</text>${content}</g>`;
  const diagram = (mode, list) => `<g class="kafka-cutover-example kafka-cutover-example-${mode}">
    ${node(32,41,list[0],"payment",text(list[1]))}
    ${node(350,41,list[2],"inventory",text(list[3],"kafka-cutover-awaiting") + text(list[4],"kafka-cutover-saved"))}
    ${node(32,166,list[5],"orders",text(list[6],"kafka-cutover-idle") + text(list[7],"kafka-cutover-held") + text(list[8],"kafka-cutover-released"))}
    ${node(350,166,list[9],"refund",text("Waiting for publish","kafka-cutover-unpublished") + text(list[10],"kafka-cutover-published"))}</g>`;

  return `<section id="track-cutover" class="panel kafka-cutover-demo" data-example="cricket" aria-labelledby="kafka-cutover-title">
    <h2 id="kafka-cutover-title">Cutover · Finish the earlier event before releasing the next one</h2>
    <fieldset class="kafka-cutover-examples"><legend>Choose an example</legend>
    <label class="choice"><input type="radio" name="kafka-cutover-example" value="cricket" checked> Cricket scorecard</label>
    <label class="choice"><input type="radio" name="kafka-cutover-example" value="order"> Order 42</label></fieldset>
    <svg class="kafka-scene-diagram kafka-cutover-diagram" viewBox="0 0 620 290" aria-hidden="true" focusable="false">
    <path class="kafka-cutover-wire kafka-cutover-payment-wire" d="M270 83h76m-9-8 9 8-9 8"/>
    <path class="kafka-cutover-wire kafka-cutover-signal-wire" d="M467 126v27H152v22m-8-9 8 9 8-9"/>
    <path class="kafka-cutover-wire kafka-cutover-refund-wire" d="M270 208h76m-9-8 9 8-9 8"/>
    ${diagram("cricket",labels.cricket)}${diagram("order",labels.order)}
    <g class="kafka-scene-token" id="kafka-cutover-token"><rect x="-18" y="-12" width="36" height="26" rx="5"/>
    <text text-anchor="middle" y="7">→</text></g></svg>
    ${renderKafkaPlayback("kafka-cutover")}</section>`;
}
