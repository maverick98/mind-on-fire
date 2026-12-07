
const kafkaFaqQuestions = [
  "What problem does Kafka solve?",
  "When is the database enough?",
  "When is a RabbitMQ queue enough?",
  "When does Kafka earn its keep?",
  "Why did LinkedIn build Kafka?",
  "How is redelivery different from replay?",
  "When are RabbitMQ Streams enough?",
  "When did these capabilities arrive?",
  "What happens if the invoice worker crashes?",
  "How can two workers run and still save one invoice?",
  "Why does PostgreSQL make the second insert wait?",
  "How did JMS and J2EE handle order 42?"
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
    '<p class="kafka-refresher-links"><a href="#' + progressKey + '-section-1">Open the FAQ</a><a href="#' + progressKey + '-lab">PostgreSQL lab</a></p>',
    '</section>',
    '<section class="panel kafka-scene" aria-labelledby="kafka-scene-title">',
    '<h2 id="kafka-scene-title">Order 42 · A crash between commit and acknowledgment</h2>',
    '<svg class="kafka-scene-diagram" viewBox="0 0 620 280" aria-hidden="true" focusable="false">',
    '<path class="kafka-scene-edge" d="M112 112H508M112 112L310 225L508 112"/>',
    node(112,112,"Worker A","a"), node(310,112,"Kafka","broker"), node(508,112,"Worker B","b"), node(310,225,"Database","db"),
    '<g class="kafka-scene-token" id="kafka-scene-token"><rect x="-23" y="-44" width="46" height="29" rx="4"/><text text-anchor="middle" y="-25">42</text></g>',
    '<text class="kafka-scene-saved" x="310" y="172" text-anchor="middle">INVOICE SAVED</text>',
    '</svg>',
    '<div class="kafka-scene-caption" role="status" aria-live="polite">',
    '<p class="kafka-scene-count" id="kafka-scene-count"></p><h3 id="kafka-scene-step"></h3><p id="kafka-scene-detail"></p>',
    '</div>',
    '<div class="stage-controls"><button type="button" id="kafka-scene-prev">Previous</button>',
    '<button type="button" id="kafka-scene-next">Next step</button>',
    '<button type="button" class="kafka-scene-play" id="kafka-scene-play">Play animation</button></div>',
    '</section>'
  ].join("");
}

function bindKafkaRefresher() {
  const scene = document.querySelector(".kafka-scene");
  const get = id => scene.querySelector("#kafka-scene-" + id);
  const previous = get("prev"), next = get("next"), play = get("play");
  let index = 0;
  let timer;

  function render() {
    const step = kafkaInvoiceSteps[index];
    scene.dataset.node = step.node;
    scene.dataset.saved = String(Boolean(step.saved));
    get("token").style.transform = "translate(" + step.x + "px, " + step.y + "px)";
    get("count").textContent = "Step " + (index + 1) + " of " + kafkaInvoiceSteps.length;
    get("step").textContent = step.title;
    get("detail").textContent = step.detail;
    previous.disabled = index === 0;
    next.disabled = index === kafkaInvoiceSteps.length - 1;
  }

  function pause() {
    clearTimeout(timer);
    timer = undefined;
    play.textContent = index === kafkaInvoiceSteps.length - 1 ? "Replay animation" : "Play animation";
  }

  function advance() {
    timer = setTimeout(() => {
      if (!scene.isConnected) return;
      index++;
      render();
      if (index < kafkaInvoiceSteps.length - 1) advance();
      else pause();
    }, 3000);
  }

  previous.onclick = () => { index--; pause(); render(); };
  next.onclick = () => { index++; pause(); render(); };
  play.onclick = () => {
    if (timer) return pause();
    if (index === kafkaInvoiceSteps.length - 1) { index = 0; render(); }
    play.textContent = "Pause animation";
    advance();
  };
  render();
}
