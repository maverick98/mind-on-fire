function systemSkill(metadata, scenarios) {
  return interviewSkill(...metadata, scenarios.map(row => interviewQuestion(...row)));
}

const rabbitmqInterviewSkills = [
  systemSkill(["routing","Exchanges and routing",1,1,"rabbit-exchanges","2:4"], [
    ["Two independent readers", "Billing and email both require every OrderAccepted event. How should consumers be attached?",
      "Bind two separate queues to the exchange; scale each queue with competing consumers.",
      "Attach both services to the same queue.", "Consumers of one queue divide that queue’s work.",
      "Give both workers the same routing key but no queues.", "Consumers receive from destinations, while bindings route publications.",
      "Independent delivery and worker competition require different queue topology.", "Stop one service and verify that its backlog does not prevent the other from consuming."],
    ["Confirmed but nowhere routed", "A mandatory publish is confirmed and returned while the worker sees nothing. Which part failed?",
      "The routing did not find a queue even though the broker accepted responsibility for handling the publish.",
      "A confirm proves the worker processed it.", "Confirm is a publisher-to-broker observation.",
      "A return necessarily means the broker never received the bytes.", "A broker can return a known, unroutable publication.",
      "Publication and routing outcomes are separate evidence.", "Observe returns and confirms, then test missing bindings before deployment.", {source:"rabbit-confirms"}],
    ["A topology migration duplicates an effect", "A migration creates two queues bound to the same invoice command and starts invoice workers on both. What can happen?",
      "Both queues can receive a copy, so two workers can try the same invoice operation.",
      "RabbitMQ elects exactly one queue for each direct exchange key.", "One publish can match more than one binding.",
      "The delivery tags from both queues give a shared dedupe key.", "Delivery tags are scoped to channels, not durable operation identity.",
      "Routing fan-out is useful for facts, while duplicate execution of a command needs protection.", "Fence the old workflow at cutover, or share a durable idempotency check across both paths."]
  ]),
  systemSkill(["publish","Publisher uncertainty and outbox",2,2,"rabbit-confirms","d:7"], [
    ["The order exists and the work is gone", "The API crashes after committing the order but before basicPublish. What closes the gap?",
      "Write the order and a stable outbox record in the same database transaction.",
      "Use a persistent message in basicPublish.", "A message policy cannot preserve a call that never happened.",
      "Publish before writing SQL.", "A worker could receive an event for an order that never committed.",
      "One SQL commit covers business state and pending publication.", "Measure oldest unpublished intent age and recover relay progress after failure."],
    ["The confirm went missing", "The relay timed out waiting for a confirm. Can it safely assume the broker did not route its message?",
      "No. Retry using the same business operation ID and tolerate duplicate publication.",
      "Yes. A timeout rolls back the broker.", "An already-routed message can survive a lost acknowledgment.",
      "Send a different operation ID as part of every retry.", "That obscures duplicate effects from the sink.",
      "A lost confirm leaves the outcome uncertain at the producer.", "Verify the worker tolerates retry between a broker acceptance and outbox publication bookkeeping."],
    ["The broker outage moves to SQL", "A relay backlog grows while RabbitMQ is unavailable. Publishing resumes and the relay floods the broker and workers. What was missing?",
      "A bounded catch-up and retry budget tied to broker and sink capacity.",
      "Only more outbox storage.", "Retention may preserve the backlog but does not make the recovery rate safe.",
      "Drop the oldest outbox rows when broker health returns.", "That loses accepted work if durability was part of the contract.",
      "During catch-up, new traffic and backlog compete for the same downstream service.", "Measure backlog age and sustainable surplus. Drain by priority and respect downstream limits.", {lesson:4,section:2,source:"rabbit-reliability",pdf:"s:13"}]
  ]),
  systemSkill(["settlement","Acknowledgment and retry",3,1,"rabbit-confirms","t:5"], [
    ["One channel’s tag on another channel", "Worker A receives delivery tag 17 on channel X. A helper acknowledges 17 on a different channel. Why is that wrong?",
      "A delivery tag is channel-scoped and must be acknowledged on the delivering channel.",
      "It works because tags are globally unique per queue.", "The same number can refer to different deliveries on different channels.",
      "It works if the payload is identical.", "Acknowledgments address the channel’s tag, not matching payload bytes.",
      "Delivery bookkeeping needs the correct transport scope.", "Retain the channel owner and use a separate immutable operation ID in the application."],
    ["Invoice committed, ack lost", "The database committed an invoice and the channel closed before basicAck. The delivery returns. What do you do?",
      "Check the stable operation ID in the same authority as the invoice and settle the duplicate safely.",
      "Run all database work again because redelivered means it never completed.", "A delivery flag says nothing about the database outcome.",
      "Ack first on all future deliveries so nothing is duplicated.", "A crash after ack can lose work that never committed.",
      "Commit the business effect and operation claim together, then acknowledge.", "Drill crash points before SQL commit, after commit and after settlement."],
    ["A poison event monopolizes the queue", "An invalid message is nacked with immediate requeue forever. Latency rises and later messages for the same order may be dependent. What is a safer policy?",
      "Classify failure, limit retries and quarantine permanent failures. Preserve required prerequisites per key.",
      "Increase prefetch so the bad record has more simultaneous attempts.", "That can widen in-flight work without making a bad payload valid.",
      "Send it to a DLQ and always let all subsequent commands proceed.", "Dependent commands may require the missing transition.",
      "A DLQ is an exception workflow with ordering and ownership decisions.", "Record event ID and failure reason and define an authorized replay process.", {section:2,source:"rabbit-dlx"}]
  ]),
  systemSkill(["quorum","Queue availability and capacity",4,1,"rabbit-quorum","d:9"], [
    ["The last replica cannot make progress", "Only one member of a three-member quorum queue is reachable. Can it continue writes safely under the normal queue policy?",
      "No. It needs a reachable majority of the queue members.",
      "Yes, because the client is still connected.", "Connection health does not establish quorum.",
      "Yes, when three unrelated brokers answer pings.", "Membership and connectivity of this queue are what matter.",
      "With fixed three-member placement the reachable majority is two.", "Measure queue member placement and distinguish broker health from queue leadership."],
    ["Connections look healthy, publish futures time out", "A broker under resource pressure limits new publishes. Existing TCP connections stay open. What does a successful ping prove?",
      "Transport liveness only. Check flow control, resource alarms, and caller delivery deadlines.",
      "Every publish is durable if the connection responds.", "Transport and publisher confirmation are different observations.",
      "Increase client buffers to solve the storage bottleneck.", "More buffers can hide backpressure and delay useful recovery.",
      "Broker admission can degrade without a disconnected socket.", "Limit in-flight sends and observe confirm latency and oldest pending outbox work.", {section:2,source:"rabbit-reliability"}],
    ["Recovery capacity is the surplus", "The system accumulates 120,000 jobs. New work remains at 1,200/s and restored service is 1,600/s. How long does the initial backlog take to drain in this model?",
      "300 seconds, at 400 jobs/s of surplus.",
      "75 seconds, dividing by the full service rate.", "New work still consumes 1,200/s of that capacity.",
      "It cannot drain while new jobs keep arriving.", "A positive recovery surplus drains backlog.",
      "Catch-up is different from nominal throughput.", "Measure oldest job age, deadlines and hot queues after a replica loss.", {section:2,source:"lb-overload",pdf:"s:13"}]
  ]),
  systemSkill(["fit","Work queues, replay, and architecture",5,1,"rabbit-streams","2:4"], [
    ["An ordinary work queue is not the audit archive", "A worker acknowledges an invoice job and a new audit consumer wants all past invoice transitions. What should be added?",
      "Retained history with scoped readers, separate from ordinary acknowledged work.",
      "A new ordinary consumer on the same queue.", "Settled work does not become available to a later audit reader.",
      "Use the delivery tag as a month of history.", "The tag identifies a delivery, not retained content.",
      "Work settlement and retained replay serve different requirements.", "Compare a database log, RabbitMQ Streams or Kafka against retention and reader requirements."],
    ["Two brokers without a consistent source", "The API publishes to RabbitMQ for work and Kafka for analytics using two independent calls. It can die between them. Which improvement addresses the flaw?",
      "Use one committed source and independently recoverable publication to the two destinations if both are needed.",
      "Retry with different IDs in both brokers.", "New identifiers make reconciliation harder and can duplicate effects.",
      "Add SSE because it synchronizes the brokers.", "SSE is a browser delivery mechanism and does not commit either publication.",
      "Each destination needs its own publication evidence. The producer must survive a partial success.", "Preserve a source event ID and validate that each sink catches up without disrupting the other."],
    ["The small database workflow", "You handle 200 invoices per day. The database can transactionally claim pending work and consumers need neither independent routing nor replay. What is a proportionate starting point?",
      "Start with the durable database job and a bounded worker. Add a broker when requirements justify it.",
      "Deploy Kafka and RabbitMQ immediately because async always needs both.", "Asynchronous execution does not specify a transport.",
      "Keep only an in-memory thread queue.", "It cannot recover accepted work after process loss.",
      "Select the smallest architecture meeting the stated recovery contract.", "Document the trigger for moving to a broker, such as independent routing or service isolation."]
  ])
];

const rabbitmqDesignInterviews = [
  {id:"invoice",title:"One invoice from a retried RabbitMQ delivery",
   prompt:"C accepts an order and the relay loses a publisher confirm. A worker commits the invoice then crashes before ack. Draw every boundary and propose an improvement that prevents a second invoice.",
   skills:["publish","settlement","routing"],
   rubric:["Show order plus outbox in one transaction and separate confirm, return, and consumer ack.", "Use stable identity and transactionally guard the invoice. Explain uncertain outcomes at both crashes.", "Run unroutable, before-commit and after-commit drills. Specify prefetch, retry bounds and evidence."]},
  {id:"backlog",title:"Recover a quorum queue and decide what not to replay",
   prompt:"A three-member queue loses two replicas. When it returns, a backlog contains expired jobs, poison inputs and audit-relevant order history. Explain availability, recovery sizing, and the role of a separate history.",
   skills:["quorum","settlement","fit"],
   rubric:["Explain queue-specific majority and what producers know about unconfirmed writes.", "Compute recovery from surplus throughput and separate delayed retries and invalid work.", "Choose a retained history only where replay is required, with measurable recovery and no lost business effect."]}
];
