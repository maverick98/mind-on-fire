
const kafkaFaqQuestions = [
  "What problem does Kafka solve?",
  "When is the database enough?",
  "When is a RabbitMQ queue enough?",
  "When does Kafka earn its keep?",
  "Why did LinkedIn build Kafka?",
  "What is the difference between catch-up, redelivery, and replay?",
  "When are RabbitMQ Streams enough?",
  "When did these capabilities arrive?",
  "What happens if the scorecard worker crashes?",
  "How can two workers run and still save one final scorecard?",
  "Why does PostgreSQL make the second insert wait?",
  "How would JMS and J2EE handle the scorecard job?",
  "How do RabbitMQ Streams and Kafka Streams join a delivery and its correction?"
];

const kafkaScorecardSteps = [
  { x: 310, y: 112, node: "broker", title: "Kafka holds the job",
    detail: "The scoring system submits a job to generate the final scorecard for match 80. Workers A and B share the work." },
  { x: 112, y: 112, node: "a", title: "Worker A acquires the job",
    detail: "A holds the Kafka record temporarily and starts generating the final scorecard." },
  { x: 310, y: 225, node: "db", saved: true, title: "The final scorecard is saved",
    detail: "A commits the final scorecard for match 80 in the database, then crashes before Kafka receives its acknowledgment." },
  { x: 508, y: 112, node: "b", saved: true, title: "Kafka gives the job to B",
    detail: "A’s acquisition lock expires. B receives the job and finds the final scorecard that A already saved." },
  { x: 310, y: 112, node: "broker", saved: true, title: "Worker B acknowledges",
    detail: "After verifying the existing final scorecard, B acknowledges its delivery. The share group has finished the job." }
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
    '<p>In match 80, ball 10.4 is recorded as four runs and later corrected to two. Scorecard needs the live feed, Audit catches up after an outage, and Integrity replays it next week. Kafka keeps a shared history so each application can read on its own schedule, within retention.</p>',
    '<dl class="kafka-refresher-choices">',
    '<div><dt>Database</dt><dd>What is the current score?</dd></div>',
    '<div><dt>Work queue</dt><dd>Who will generate the final scorecard?</dd></div>',
    '<div><dt>Retained log</dt><dd>Who needs to read or replay the delivery history?</dd></div>',
    '</dl>',
    '<p class="kafka-refresher-links"><a href="#' + progressKey + '-flow">Match walkthrough</a><a href="#' + progressKey + '-architecture">Cluster architecture</a><a href="#' + progressKey + '-section-1">Open the FAQ</a><a href="#' + progressKey + '-lab">PostgreSQL lab</a></p>',
    '</section>',
    renderKafkaMatchFlow(),
    renderKafkaArchitecture(),
    '<section class="panel kafka-scene" aria-labelledby="kafka-scene-title">',
    '<h2 id="kafka-scene-title">Match 80 · A crash between commit and acknowledgment</h2>',
    '<svg class="kafka-scene-diagram" viewBox="0 0 620 280" aria-hidden="true" focusable="false">',
    '<path class="kafka-scene-edge" d="M112 112H508M112 112L310 225L508 112"/>',
    node(112,112,"Worker A","a"), node(310,112,"Kafka","broker"), node(508,112,"Worker B","b"), node(310,225,"Database","db"),
    '<g class="kafka-scene-token" id="kafka-scene-token"><rect x="-23" y="-44" width="46" height="29" rx="4"/><text text-anchor="middle" y="-25">80</text></g>',
    '<text class="kafka-scene-saved" x="310" y="172" text-anchor="middle">SCORECARD SAVED</text>',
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
}

const kafkaMatchSteps = [
  { x: 310, y: 76, node: "producer", title: "Record · what happened?",
    detail: "The scoring feed publishes BallRecorded for ball 10.3, then again for ball 10.4. Each record has a payload describing one delivery and the same key, match-80. The log preserves both deliveries as the score changes." },
  { x: 310, y: 112, node: "topic", title: "Topic · where should readers look?",
    detail: "The producer sends the records to match-events. This topic name lets Scorecard and Audit find the same delivery feed without the publisher knowing which applications subscribe." },
  { x: 195, y: 202, node: "partition", title: "Partition · where can work run in parallel?",
    detail: "A topic is split into ordered logs called partitions. Ball 10.3 lands in P1. With stable key routing, ball 10.4 follows in P1 because both use match-80. Data for other matches can go to P0 and be processed in parallel. Kafka orders each partition independently." },
  { x: 360, y: 202, node: "offset", title: "Offset · where do I resume?",
    detail: "Ball 10.3 has offset 24 and ball 10.4 has offset 25 in P1. Offset 25 in P0 identifies a different record. After handling offset 25, a group can commit 26 as its next position and resume there after a restart. Each group keeps a position for each partition." },
  { x: 82, y: 309, node: "scorecard", title: "Scorecard reads now",
    detail: "Scorecard applies the four runs for ball 10.4 and saves the result. Then it commits its next position. The delivery stays in the log for other applications to read." },
  { x: 234, y: 309, node: "audit", title: "Audit catches up after an outage",
    detail: "Audit comes back after a 20-minute outage. Its group resumes from its own saved position and reads the same delivery that Scorecard already processed." },
  { x: 386, y: 309, node: "analytics", title: "Analytics reads in bulk",
    detail: "Analytics reads the day’s deliveries and corrections overnight. If a calculation turns out to be wrong, its group can rewind and run the corrected calculation on the retained events." },
  { x: 538, y: 309, node: "integrity", title: "Integrity joins next week",
    detail: "Integrity starts a new group at an earlier position and tests a new rule on match 80. This works while the events are still retained. Kafka earns its keep when independent readers need the same live feed and history often enough to justify operating the log." }
];

function renderKafkaMatchFlow() {
  const reader = (x, label) => [
    '<g class="kafka-flow-reader kafka-flow-' + label.toLowerCase() + '" transform="translate(' + x + ' 349)">',
    '<path class="kafka-flow-extrusion" d="M-62-12h116l9 9v41H-53l-9-9z"/>',
    '<rect x="-62" y="-12" width="116" height="41" rx="5"/>',
    '<text x="-4" y="14" text-anchor="middle">' + label + '</text></g>'
  ].join("");

  return [
    '<section id="track-flow" class="panel kafka-flow" aria-labelledby="kafka-flow-title">',
    '<h2 id="kafka-flow-title">How Kafka works · Follow match 80 from the scoring feed</h2>',
    '<svg class="kafka-scene-diagram kafka-flow-diagram" viewBox="0 0 620 398" aria-hidden="true" focusable="false">',
    '<g class="kafka-flow-producer"><path class="kafka-flow-extrusion" d="M194 19h228l10 9v46H204l-10-9z"/>',
    '<rect x="194" y="19" width="228" height="46" rx="7"/><text x="308" y="49" text-anchor="middle">Scoring feed</text></g>',
    '<path class="kafka-flow-wire" d="M310 76v20M310 274v23M82 331v-34h456v34M234 297v34M386 297v34"/>',
    '<path class="kafka-flow-extrusion" d="M28 98h551l13 12v168H41l-13-12z"/>',
    '<rect class="kafka-flow-topic" x="28" y="98" width="551" height="168" rx="10"/>',
    '<text class="kafka-flow-topic-label" x="49" y="132">match-events topic</text>',
    '<rect class="kafka-flow-partition" x="49" y="144" width="506" height="42" rx="5"/>',
    '<rect class="kafka-flow-partition kafka-flow-p1" x="49" y="201" width="506" height="47" rx="5"/>',
    '<text class="kafka-flow-lane" x="63" y="171">P0</text><text class="kafka-flow-other" x="132" y="171">Other matches</text>',
    '<text class="kafka-flow-lane" x="63" y="231">P1</text>',
    '<g class="kafka-flow-records"><rect x="118" y="208" width="154" height="33" rx="4"/><text x="130" y="230">Ball 10.3</text>',
    '<text class="kafka-flow-offset" x="233" y="230">24</text>',
    '<g class="kafka-flow-later"><rect x="283" y="208" width="154" height="33" rx="4"/><text x="295" y="230">Ball 10.4</text>',
    '<text class="kafka-flow-offset" x="398" y="230">25</text></g></g>',
    reader(82,"Scorecard"), reader(234,"Audit"), reader(386,"Analytics"), reader(538,"Integrity"),
    '<g class="kafka-scene-token kafka-flow-token" id="kafka-flow-token"><rect x="-20" y="-12" width="40" height="25" rx="5"/>',
    '<text text-anchor="middle" y="6">80</text></g></svg>',
    '<p class="kafka-flow-key">P0 and P1 are partition numbers. Reading the events in P1 leaves them available until Kafka’s cleanup policy removes them.</p>',
    renderKafkaPlayback("kafka-flow"),
    '<dl class="kafka-flow-glossary">',
    '<div><dt>Record</dt><dd>One stored event, such as BallRecorded.</dd></div>',
    '<div><dt>Topic</dt><dd>The name writers and readers use to find a stream.</dd></div>',
    '<div><dt>Partition</dt><dd>One ordered slice of a topic. Slices allow parallel work.</dd></div>',
    '<div><dt>Offset</dt><dd>A record’s position within its partition. Readers use positions to resume or replay.</dd></div>',
    '</dl></section>'
  ].join("");
}


const kafkaArchitectureSteps = [
  { x: 102, y: 99, node: "bootstrap", title: "Bootstrap · find the cluster",
    detail: "The scoring feed opens a connection to a bootstrap broker, B in this example. B returns metadata about the match-events topic and its partition leaders. Bootstrap addresses provide a way in. The client then connects to the broker that leads the partition it needs." },
  { x: 477, y: 101, node: "metadata", title: "KRaft controllers · coordinate the brokers",
    detail: "The controller quorum maintains cluster metadata, including which broker leads partition 1. An active controller coordinates changes. For three controllers, a quorum needs two. That metadata quorum is separate from the brokers that store and serve the records. The producer gets its routing information from brokers and sends its data to a broker." },
  { x: 101, y: 177, node: "append", title: "Leader · append BallRecorded",
    detail: "The producer routes match-80 to partition 1 and sends BallRecorded for ball 10.4 to its leader on broker A. A appends the record to that partition and assigns offset 25. Each partition has its own leader and offsets." },
  { x: 399, y: 226, node: "replication", title: "Followers · keep copies for recovery",
    detail: "Brokers B and C fetch the leader’s records and copy them into their replica logs. Here all three replicas are in sync. With acks=all, the producer waits for all current in-sync replicas to replicate the write. The minimum in-sync replica setting controls how small that set may be for the write to succeed." },
  { x: 310, y: 321, node: "fetch", title: "Consumers · fetch and checkpoint",
    detail: "Scorecard fetches from P1, saves the four runs at offset 25 in its database, and commits 26 as its next position. Audit has an independent group checkpoint. The database stores the scorecard. Kafka stores the group’s reading progress." },
  { x: 102, y: 177, node: "failure", title: "Broker A fails · choose an eligible replica",
    detail: "The active controller coordinates a leader change. If broker B is an eligible in-sync replica, it can become the new leader of partition 1. Producers and consumers refresh metadata and reconnect. Other partitions can have different leaders and continue independently." },
  { x: 310, y: 177, node: "recovery", title: "Broker B leads · keep the same log position",
    detail: "The partition keeps its identity and surviving record offsets. Clients send new requests to broker B. A restarted Scorecard consumer can resume from its committed position if that history is available. Replication handles a broker loss. Retention and group checkpoints support recovery and replay for readers." }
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
    '<text text-anchor="middle" y="6">80</text></g></svg>',
    '<p class="kafka-flow-key">The broker roles shown are for the match-events topic’s partition 1. The diagram follows one record through a cluster with three replicas.</p>',
    renderKafkaPlayback("kafka-architecture"),
    '<p class="kafka-refresher-links"><a href="#kafka-03">Go deeper into KRaft, replication, and broker failure</a></p>',
    '</section>'
  ].join("");
}


const kafkaPartitionSteps = [
  { x: 312, y: 92, node: "single", title: "One partition · one ordered line",
    detail: "All matches share one log. Its leader handles every append. Within the Scorecard consumer group, only worker A can own this partition. Workers B and C are idle even with deliveries waiting." },
  { x: 282, y: 133, node: "parallel", title: "Seven partitions · matches can run in parallel",
    detail: "With seven partitions, matches 85, 80, and 87 land in P0, P1, and P2. Only these three lanes are pictured. Scorecard workers A, B, and C can read the pictured partitions in parallel. The partitions can also have different leaders." },
  { x: 399, y: 133, node: "sequence", title: "One match · ball 10.3 before ball 10.4",
    detail: "With stable routing by match ID, both deliveries with key match-80 land in P1. The feed publishes ball 10.3 before ball 10.4. When they are appended in that sequence, worker B reads them in that sequence. The other matches proceed independently. Kafka provides append order within each partition." },
  { x: 487, y: 133, node: "groups", title: "Separate groups · Scorecard and Audit each get a read",
    detail: "Scorecard workers split the partitions within their group. Audit uses a separate group, so it can read all partitions from its own positions. Adding workers divides Scorecard’s work. Adding Audit creates an independent reader." }
];

function renderKafkaPartitionFlow() {
  const record = (x, y, label, kind = "") =>
    '<g class="kafka-partition-record ' + kind + '" transform="translate(' + x + ' ' + y + ')">' +
      '<rect width="102" height="30" rx="4"/><text x="51" y="21" text-anchor="middle">' + label + '</text></g>';
  const lane = (number, y, match, worker, balls) => [
    '<g class="kafka-partition-lane kafka-partition-lane-' + number + '">',
    '<path class="kafka-flow-extrusion" d="M24 ' + y + 'h552l15 12v58H39l-15-12z"/>',
    '<rect class="kafka-partition-band" x="24" y="' + y + '" width="552" height="58" rx="7"/>',
    '<text x="40" y="' + (y + 36) + '">P' + number + '</text>',
    '<text class="kafka-partition-match" x="91" y="' + (y + 36) + '">Match ' + match + '</text>',
    record(222, y + 14, balls[0]),
    record(338, y + 14, balls[1], number === 1 ? "kafka-partition-ball-80" : ""),
    '<path class="kafka-flow-wire" d="M447 ' + (y + 31) + 'h26"/>',
    '<text class="kafka-partition-owner" x="482" y="' + (y + 36) + '">Worker ' + worker + '</text></g>'
  ].join("");

  return [
    '<section id="track-flow" class="panel kafka-partition-demo" aria-labelledby="kafka-partition-title">',
    '<h2 id="kafka-partition-title">Why split the match-events topic?</h2>',
    '<svg class="kafka-scene-diagram kafka-partition-diagram" viewBox="0 0 620 300" aria-hidden="true" focusable="false">',
    '<g class="kafka-partition-single"><text x="25" y="44">match-events · 1 partition</text>',
    '<path class="kafka-flow-extrusion" d="M24 74h552l15 12v94H39l-15-12z"/>',
    '<rect class="kafka-partition-band" x="24" y="74" width="552" height="94" rx="7"/>',
    '<text x="40" y="109">Partition 0</text>',
    record(42, 126, "85 · 7.1"), record(154, 126, "80 · 10.3"),
    record(266, 126, "87 · 1.2"), record(378, 126, "80 · 10.4"),
    '<text x="40" y="222">Scorecard A reads P0</text>',
    '<text class="kafka-partition-muted" x="40" y="256">Workers B and C are idle</text></g>',
    '<g class="kafka-partition-split"><text x="25" y="34">match-events · 7 partitions (3 shown)</text>',
    lane(0,49,85,"A",["Ball 7.1","Ball 7.2"]), lane(1,126,80,"B",["Ball 10.3","Ball 10.4"]), lane(2,203,87,"C",["Ball 1.2","Ball 1.3"]),
    '<text class="kafka-partition-audit" x="29" y="284">Audit can read P0, P1, and P2 independently</text></g>',
    '<g class="kafka-scene-token" id="kafka-partition-token"><rect x="-21" y="-11" width="42" height="26" rx="5"/>',
    '<text text-anchor="middle" y="8">80</text></g></svg>',
    renderKafkaPlayback("kafka-partition"),
    '<p class="kafka-refresher-links"><a href="#kafka-01-resize">See what changes when you add partitions</a></p>',
    '</section>'
  ].join("");
}


const kafkaHardwareSteps = [
  { x: 211, y: 94, node: "append", title: "A batch enters Broker A",
    detail: "The scoring feed sends ball 10.4 with other records for P1. Kafka appends the batch to P1’s active log segment. Linux updates the file’s cached pages in RAM and marks them dirty." },
  { x: 405, y: 94, node: "warm", title: "Scorecard follows the warm tail",
    detail: "Scorecard fetches the latest records. When those file pages are already resident, Linux can serve them from RAM. The NIC still sends the bytes, and the broker still does protocol work." },
  { x: 293, y: 151, node: "writeback", title: "Linux writes dirty pages to storage",
    detail: "The kernel writes dirty file pages back to disk. If the disk sustains less than the incoming write rate, dirty data builds up and the kernel can throttle writing. Producer acknowledgment follows Kafka’s replication settings." },
  { x: 403, y: 195, node: "cold", title: "Audit replays a cold segment",
    detail: "The old segment is out of cache. Linux reads it from disk into RAM before Kafka can send it to Audit. Audit now spends disk bandwidth and network bandwidth alongside the live scorecard and ongoing replication." }
];

function renderKafkaHardwareFlow() {
  const card = (x, y, title, detail) => `<g transform="translate(${x} ${y})">
    <path class="kafka-flow-extrusion" d="M0 0h169l8 8v60H8l-8-8z"/>
    <rect class="kafka-offset-card" width="169" height="60" rx="5"/>
    <text x="11" y="26">${title}</text>
    <text class="kafka-offset-small" x="11" y="47">${detail}</text></g>`;

  return `<section id="track-flow" class="panel kafka-hardware-demo" aria-labelledby="kafka-hardware-title">
    <h2 id="kafka-hardware-title">Match 80 · The path through Broker A</h2>
    <svg class="kafka-scene-diagram kafka-offset-diagram" viewBox="0 0 620 258" aria-hidden="true" focusable="false">
      <defs><marker id="kafka-hardware-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0 0l7 3.5-7 3.5z" fill="#ffd49b"/>
      </marker></defs>
      <text class="kafka-offset-small" x="226" y="43">Broker A · P1</text>
      <path class="kafka-hardware-route kafka-hardware-append" d="M201 94h24"/>
      <path class="kafka-hardware-route kafka-hardware-warm" d="M395 94h24"/>
      <path class="kafka-hardware-route kafka-hardware-writeback" d="M293 124v47"/>
      <path class="kafka-hardware-route kafka-hardware-cold" d="M328 171v-47m67-13h13v90h11"/>
      ${card(32,64,"Scoring feed","Record batch")}
      ${card(226,64,"Page cache","File pages in RAM")}
      ${card(420,64,"Scorecard","Live tail")}
      ${card(226,172,"Disk","Log segments")}
      ${card(420,172,"Audit","Older history")}
      <g class="kafka-scene-token" id="kafka-hardware-token"><circle r="5" fill="#ffd49b"/></g>
    </svg>
    ${renderKafkaPlayback("kafka-hardware")}
  </section>`;
}

const kafkaOffsetSteps = [
  { x: 176, y: 48, node: "read", title: "Scorecard reads offset 25",
    detail: "Kafka’s saved bookmark for the Scorecard group on P1 is 25. The worker reads the record at 25: four runs off ball 10.4. Reading it leaves the saved bookmark at 25." },
  { x: 176, y: 48, node: "save", saved: true, title: "The database commit saves the four",
    detail: "Scorecard saves ball 10.4 as four runs in its database. Kafka still has 25 as the group’s bookmark because Scorecard has yet to send an offset commit." },
  { x: 176, y: 48, node: "crash", saved: true, title: "The worker crashes before committing to Kafka",
    detail: "The database still has ball 10.4 and its four runs. Kafka still has the bookmark at 25. Another worker in the Scorecard group can take over P1." },
  { x: 176, y: 48, node: "retry", saved: true, title: "The next worker reads 25 again",
    detail: "The new worker uses the group’s bookmark and sees the same record. It recognizes ball 10.4 by its delivery ID and leaves the already saved four runs alone." },
  { x: 444, y: 48, node: "commit", saved: true, title: "Kafka saves 26 as the next position",
    detail: "The worker commits 26 to the group coordinator. Kafka stores it in __consumer_offsets for the Scorecard group’s P1. There is no record at 26 yet in this example. The worker waits for the next record. Audit’s bookmark stays independent." }
];

function renderKafkaOffsetFlow() {
  return `<section id="track-offset" class="panel kafka-offset-demo" aria-labelledby="kafka-offset-title">
    <h2 id="kafka-offset-title">Why Scorecard reads 25 and commits 26</h2>
    <p>In match 80, follow ball 10.4 through two separate writes. The database stores the four runs. Kafka stores the Scorecard group’s bookmark for P1.</p>
    <svg class="kafka-scene-diagram kafka-offset-diagram" viewBox="0 0 620 253" aria-hidden="true" focusable="false">
      <text x="34" y="30">match-events · P1</text>
      <path class="kafka-flow-extrusion" d="M34 75h541l11 10v70H45l-11-10z"/>
      <rect class="kafka-offset-card kafka-offset-record" x="34" y="75" width="274" height="70" rx="6"/>
      <rect class="kafka-offset-card kafka-offset-empty" x="318" y="75" width="257" height="70" rx="6"/>
      <text x="53" y="105">Offset 25</text>
      <text class="kafka-offset-small" x="53" y="130">Ball 10.4 · Four runs</text>
      <text x="338" y="105">Offset 26</text>
      <text class="kafka-offset-small" x="338" y="130">Empty for now</text>
      <rect class="kafka-offset-card kafka-offset-worker" x="34" y="166" width="274" height="65" rx="6"/>
      <text x="53" y="195">Scorecard worker</text>
      <text class="kafka-offset-small kafka-offset-worker-active" x="53" y="218">Reading P1</text>
      <text class="kafka-offset-small kafka-offset-worker-crashed" x="53" y="218">Crashed</text>
      <text class="kafka-offset-small kafka-offset-worker-retry" x="53" y="218">Re-reads 25</text>
      <text class="kafka-offset-small kafka-offset-worker-waiting" x="53" y="218">Waiting at 26</text>
      <rect class="kafka-offset-card kafka-offset-db" x="318" y="166" width="257" height="65" rx="6"/>
      <text x="338" y="195">Scorecard database</text>
      <text class="kafka-offset-small kafka-offset-db-pending" x="338" y="218">Save pending</text>
      <text class="kafka-offset-small kafka-offset-db-saved" x="338" y="218">Four runs saved</text>
      <g class="kafka-scene-token" id="kafka-offset-token">
        <rect x="-99" y="-12" width="198" height="30" rx="5"/>
        <text text-anchor="middle" y="8">Scorecard bookmark</text>
      </g>
    </svg>
    ${renderKafkaPlayback("kafka-offset")}
    <p class="kafka-refresher-links"><a href="#kafka-01-coordinator-failover">See how Kafka recovers the bookmark after a broker crash</a></p>
  </section>`;
}

const kafkaCoordinatorSteps = [
  { x: 500, y: 156, node: "read", title: "Producer → broker → consumer",
    detail: "The scoring feed produces the four-run event for ball 10.4 in match 80. Broker A, the leader of match-events P1, stores it at offset 25. Scorecard A reads 25 from Broker A and saves the four runs in its database." },
  { x: 116, y: 156, node: "commit", title: "Broker C stores the bookmark for offset 26",
    detail: "Scorecard commits next offset 26 to Broker C, its group coordinator. C leads the relevant __consumer_offsets partition. Broker B already has an in-sync replica containing the bookmark by the time Scorecard receives a successful commit response." },
  { x: 116, y: 156, node: "crash", title: "Broker C crashes",
    detail: "The bookmark is temporarily unavailable while the coordinator changes. Broker B still has its copy. Broker A is still the leader of match-events P1." },
  { x: 309, y: 156, node: "takeover", title: "Broker B takes over and returns 26",
    detail: "Kafka elects Broker B to lead the internal offsets partition. B becomes the Scorecard group coordinator and loads the bookmark from its replica. When Scorecard needs to resume P1, it discovers B and asks for the group’s committed offset. B returns 26." },
  { x: 500, y: 156, node: "resume", title: "Scorecard resumes P1 at 26 from Broker A",
    detail: "Scorecard sends its fetch to Broker A, which still leads match-events P1. The four-run record is still at 25. Offset 26 is empty for now, so Scorecard waits for the next record." },
  { x: 309, y: 156, node: "a-crash", title: "Broker A also crashes",
    detail: "Broker C is already offline. A disappears while serving the cricket log, so Scorecard’s fetch is interrupted. Broker B still has the saved 26 and an in-sync copy of match-events P1. Kafka needs to elect B before Scorecard can fetch from it." },
  { x: 309, y: 156, node: "b-leads", title: "With controller quorum, B leads P1",
    detail: "Assume at least two of the three KRaft controller voters are still reachable and B is eligible to lead P1. Kafka elects B. B now has two roles: as group coordinator it supplies the saved offset 26, and as P1 leader it handles the fetch from 26. Ball 10.4 is still at offset 25." },
  { x: 309, y: 156, node: "write-blocked", title: "The next ball may still be blocked",
    detail: "B now leads P1, so Scorecard can wait at 26. The scoring feed tries to publish ball 10.5 using acks=all. With min.insync.replicas=2 and B as the only in-sync replica, the write cannot succeed. Once a second replica catches up and rejoins the in-sync set, the feed can retry." },
  { x: 309, y: 156, node: "no-quorum", title: "Alternate outcome · without quorum, P1 stays offline",
    detail: "Go back to the moment A crashes. If A, B, and C also host the only three KRaft voters, two of those voters are now down. A majority of two is required. B still has the bookmark and its P1 replica, but Kafka cannot elect it to lead P1. Scorecard cannot fetch from 26 until the controller quorum recovers and P1 gets a leader." }
];

function renderKafkaCoordinatorFlow() {
  const card = (x, y, width, title, role, name) => `<g class="kafka-coordinator-${name}" transform="translate(${x} ${y})">
    <path class="kafka-flow-extrusion" d="M0 0h${width}l8 8v61H8l-8-8z"/>
    <rect class="kafka-offset-card" width="${width}" height="61" rx="5"/>
    <text x="12" y="26">${title}</text>${role}</g>`;
  const label = (value, name = "") =>
    `<text class="kafka-offset-small ${name}" x="12" y="49">${value}</text>`;

  return `<section id="track-coordinator-failover" class="panel kafka-coordinator-demo" aria-labelledby="kafka-coordinator-title">
    <h2 id="kafka-coordinator-title">Match 80 · What if Brokers C and A both crash?</h2>
    <svg class="kafka-scene-diagram kafka-offset-diagram" viewBox="0 0 620 357" aria-hidden="true" focusable="false">
      <defs><marker id="kafka-coordinator-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0 0l8 4-8 4z" fill="#ffd49b"/>
      </marker></defs>
      <text class="kafka-offset-small" x="31" y="39">__consumer_offsets</text>
      <text class="kafka-offset-small" x="415" y="39">match-events · P1</text>
      ${card(30,54,175,"Broker C",label("Coordinator","kafka-coordinator-online") + label("Offline","kafka-coordinator-offline"),"c")}
      ${card(222,54,175,"Broker B",label("Offsets replica","kafka-coordinator-standby") + label("Replica has 26","kafka-coordinator-replica") + label("Coordinator","kafka-coordinator-promoted") + label("Coordinator + P1","kafka-coordinator-dual"),"b")}
      ${card(414,54,175,"Broker A",label("P1 leader","kafka-coordinator-a-leader") + label("Offline","kafka-coordinator-a-offline"),"a")}
      <path class="kafka-coordinator-route kafka-coordinator-read" d="M115 225v-35h346v-64"/>
      <path class="kafka-coordinator-route kafka-coordinator-read" d="M542 126v99"/>
      <path class="kafka-coordinator-route kafka-coordinator-commit" d="M349 225v-34H116v-65"/>
      <path class="kafka-coordinator-route kafka-coordinator-takeover" d="M309 126v65h73v34"/>
      <path class="kafka-coordinator-route kafka-coordinator-resume" d="M542 225v-99"/>
      <path class="kafka-coordinator-route kafka-coordinator-fetch-b" d="M383 225v-34h-74v-65"/>
      <path class="kafka-coordinator-route kafka-coordinator-denied" d="M115 225v-34h194v-18"/>
      <path class="kafka-coordinator-denied kafka-coordinator-stop" d="m302 156 14 14m0-14-14 14"/>
      ${card(30,225,238,"Scoring feed",label("Producer · sends the ball"),"producer")}
      ${card(300,225,289,"Scorecard A",label("Consumer · reads P1"),"consumer")}
      <text class="kafka-offset-small kafka-coordinator-status kafka-coordinator-no-leader" x="30" y="332">A and C offline · P1 election pending</text>
      <text class="kafka-offset-small kafka-coordinator-status kafka-coordinator-elected" x="30" y="332">Controllers have quorum · B serves P1 at 26</text>
      <text class="kafka-offset-small kafka-coordinator-status kafka-coordinator-low-isr" x="30" y="332">Write blocked · 1 in-sync replica · 2 required</text>
      <text class="kafka-offset-small kafka-coordinator-status kafka-coordinator-lost-quorum" x="30" y="332">1 of 3 controllers up · no P1 leader · 26 saved</text>
      <g class="kafka-scene-token" id="kafka-coordinator-token">
        <rect x="-55" y="-12" width="110" height="28" rx="5"/>
        <text class="kafka-coordinator-first" text-anchor="middle" y="7">Record 25</text>
        <text class="kafka-coordinator-next" text-anchor="middle" y="7">Next: 26</text>
      </g>
    </svg>
    ${renderKafkaPlayback("kafka-coordinator")}
  </section>`;
}

const kafkaResizeSteps = [
  { x: 286, y: 157, node: "seven", title: "Seven partitions · match 80 maps to P1",
    detail: "The producer serializes match-80 to UTF-8. Kafka’s default Java key routing hashes those bytes and makes the result nonnegative: 1,107,802,452. The remainder after dividing by seven is 1. Ball 10.3 and ball 10.4 are appended to P1." },
  { x: 480, y: 149, node: "nine", title: "Nine partitions · the same hash now maps to P3",
    detail: "The producer refreshes its metadata and sees nine partitions. The key bytes and hash are the same. The new divisor makes the remainder 3. Partition 3 already existed when the topic had seven partitions. The producer is just choosing a different destination for its next send." },
  { x: 310, y: 239, node: "append", title: "The correction goes to P3",
    detail: "The producer sends BallCorrected for ball 10.4 with the same match-80 key. This send goes to P3. The original deliveries stay in P1 at their original offsets." },
  { x: 480, y: 239, node: "replay", title: "Old and new events now have separate reading positions",
    detail: "A HashMap redistributes existing entries across its buckets when it resizes. Kafka preserves the old log entries. Scorecard can see the correction in P3 before it catches up to the original four in P1. If the correction depends on the original, coordinate a cutover or keep stable routing for matches already in progress." }
];

function renderKafkaResizeFlow() {
  return [
    '<section id="track-resize" class="panel kafka-resize-demo" aria-labelledby="kafka-resize-title">',
    '<h2 id="kafka-resize-title">What happens to match 80 when partitions grow from 7 to 9?</h2>',
    '<svg class="kafka-scene-diagram kafka-resize-diagram" viewBox="0 0 620 320" aria-hidden="true" focusable="false">',
    '<path class="kafka-flow-extrusion" d="M29 22h548l13 10v55H42L29 77z"/>',
    '<rect class="kafka-resize-input" x="29" y="22" width="548" height="55" rx="7"/>',
    '<text x="48" y="56">Key · match-80</text><path class="kafka-flow-wire" d="M234 49h39"/>',
    '<text class="kafka-resize-hash" x="289" y="56">Hash · 1,107,802,452</text>',
    '<path class="kafka-flow-wire" d="M306 88v12"/>',
    '<path class="kafka-flow-wire kafka-resize-wire-seven" d="M306 140v25"/>',
    '<path class="kafka-flow-wire kafka-resize-wire-nine" d="M551 140h50v115h-24"/>',
    '<rect class="kafka-resize-formula" x="29" y="100" width="548" height="40" rx="5"/>',
    '<text class="kafka-resize-seven" x="49" y="127">7 partitions · 1107802452 % 7 = 1</text>',
    '<text class="kafka-resize-nine" x="49" y="127">9 partitions · 1107802452 % 9 = 3</text>',
    '<path class="kafka-flow-extrusion" d="M29 165h548l13 10v61H42l-13-11zM29 244h548l13 10v61H42l-13-11z"/>',
    '<rect class="kafka-resize-p1" x="29" y="165" width="548" height="60" rx="7"/>',
    '<rect class="kafka-resize-p3" x="29" y="244" width="548" height="60" rx="7"/>',
    '<text x="48" y="202">P1</text><text x="48" y="281">P3</text>',
    '<g class="kafka-resize-existing"><rect x="108" y="177" width="180" height="36" rx="5"/><text x="122" y="202">Ball 10.3</text>',
    '<rect x="306" y="177" width="180" height="36" rx="5"/><text x="320" y="202">Ball 10.4</text></g>',
    '<text class="kafka-resize-empty" x="118" y="281">No match-80 records</text>',
    '<g class="kafka-resize-correction"><rect x="108" y="256" width="220" height="36" rx="5"/><text x="122" y="281">Correct ball 10.4</text></g>',
    '<g class="kafka-scene-token" id="kafka-resize-token"><rect x="-21" y="-12" width="42" height="26" rx="5"/>',
    '<text text-anchor="middle" y="7">80</text></g></svg>',
    '<p class="kafka-flow-key">The diagram shows partitions 1 and 3. The producer chooses a partition for each new send.</p>',
    renderKafkaPlayback("kafka-resize"),
    '<p class="kafka-refresher-links"><a href="#kafka-01-cutover">See how a cutover preserves order</a></p>',
    '</section>'
  ].join("");
}


const kafkaCricketCutoverSteps = [
  { x: 152, y: 24, node: "original", title: "The delivery was recorded as four runs",
    detail: "The scoring feed publishes four runs off ball 10.4 in match 80. Kafka stores it in P1 at offset 25. The Scorecard group still needs to apply it." },
  { x: 152, y: 151, node: "hold", title: "Hold the correction",
    detail: "The scorer corrects the delivery from four runs to two. During the switch from 7 to 9 partitions, the scoring feed holds the correction out of Kafka." },
  { x: 467, y: 24, node: "saved", saved: true, title: "The scorecard saves the four, then commits 26",
    detail: "Scorecard saves the four-run entry in its database. Then it commits next offset 26 for P1. The feed can use that checkpoint as confirmation because Scorecard commits only after saving all earlier updates in that partition. The correction is still on hold." },
  { x: 467, y: 151, node: "publish", saved: true, title: "Publish the correction to P3",
    detail: "The scoring feed sees the Scorecard group's P1 checkpoint at 26 or higher and publishes the two-run correction. The producer now routes match-80 to P3. Scorecard finds ball 10.4 already saved and replaces four with two." }
];

function renderKafkaCutoverFlow() {
  const text = (value, kind = "") => `<text class="kafka-cutover-secondary ${kind}" x="16" y="61">${value}</text>`;
  const node = (x, y, label, kind, content) => `<g class="kafka-cutover-node kafka-cutover-${kind}" transform="translate(${x} ${y})">
    <path class="kafka-flow-extrusion" d="M0 0h235l12 11v84H12L0 84z"/>
    <rect class="kafka-cutover-face" width="235" height="84" rx="7"/>
    <text x="16" y="31">${label}</text>${content}</g>`;
  return `<section id="track-cutover" class="panel kafka-cutover-demo" aria-labelledby="kafka-cutover-title">
    <h2 id="kafka-cutover-title">Cutover · Finish the earlier event before releasing the next one</h2>
    <svg class="kafka-scene-diagram kafka-cutover-diagram" viewBox="0 0 620 290" aria-hidden="true" focusable="false">
    <path class="kafka-cutover-wire kafka-cutover-original-wire" d="M270 83h76m-9-8 9 8-9 8"/>
    <path class="kafka-cutover-wire kafka-cutover-signal-wire" d="M467 126v27H152v22m-8-9 8 9 8-9"/>
    <path class="kafka-cutover-wire kafka-cutover-correction-wire" d="M270 208h76m-9-8 9 8-9 8"/>
    ${node(32,41,"P1 · Offset 25","original",text("Ball 10.4 · Four runs"))}
    ${node(350,41,"Scorecard","scorecard",text("Delivery pending","kafka-cutover-awaiting") + text("Saved · Commit 26","kafka-cutover-saved"))}
    ${node(32,166,"Scoring feed","feed",text("Publishes corrections","kafka-cutover-idle") + text("Correction on hold","kafka-cutover-held") + text("Correction released","kafka-cutover-released"))}
    ${node(350,166,"P3 · Correction","correction",text("Waiting for publish","kafka-cutover-unpublished") + text("Ball 10.4 · Two runs","kafka-cutover-published"))}
    <g class="kafka-scene-token" id="kafka-cutover-token"><rect x="-18" y="-12" width="36" height="26" rx="5"/>
    <text text-anchor="middle" y="7">→</text></g></svg>
    ${renderKafkaPlayback("kafka-cutover")}</section>`;
}
