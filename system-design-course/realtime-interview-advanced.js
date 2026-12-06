realtimeInterviewSkills.push(
  interviewSkill("ws-wire", "WebSocket handshakes, frames, and liveness", 15, "websocket", "ws-rfc", "p2:7", [
    interviewQuestion("A fragmented message and a Ping in the middle", "A server sends a fragmented text message. A Ping arrives between the first frame and the last continuation. Does browser JavaScript receive half a message and a Ping callback?",
      "No. The browser handles protocol Ping and assembles the fragments into one application message.",
      "Yes. Each incoming frame becomes one onmessage callback.", "Browser WebSocket exposes messages, which can span frames.",
      "The Ping is invalid until the fragmented message is complete.", "The protocol allows control frames between message fragments.",
      "WebSocket messages, frames, and control frames have distinct semantics.",
      "Use protocol heartbeat for transport liveness and instrument application progress separately."),
    interviewQuestion("Why there may be no 101", "An HTTP/2 trace shows a successfully established WebSocket with no Upgrade header or 101 response. Which mechanism explains it?",
      "Extended CONNECT over an HTTP/2 stream on a supporting path.",
      "WebSockets cannot run over HTTP/2, so the trace must be SSE.", "HTTP/2 supports WebSocket bootstrapping with extended CONNECT.",
      "The first text frame secretly contains a 101 status.", "The HTTP/2 handshake succeeds via CONNECT response semantics, before frames.",
      "HTTP/1.1 Upgrade and HTTP/2 extended CONNECT are distinct bootstrapping paths.",
      "Check browser-to-edge and edge-to-origin protocols separately when debugging a deployment.", { source: "ws-http2" }),
    interviewQuestion("A Pong is healthy while the editor is frozen", "A server sends Ping and receives Pong, while browser JavaScript is blocked and the UI does not apply any updates. Is this consistent?",
      "Yes. Protocol Pong can be handled beneath browser JavaScript.",
      "No. The browser onmessage handler sends the Pong.", "Protocol control frames are not exposed as application messages in the browser API.",
      "No. A Pong means the browser durably applied all earlier updates.", "A transport heartbeat does not acknowledge an application effect.",
      "A responsive transport peer and a responsive application can diverge.",
      "Add an application-level heartbeat or last-applied-revision report if you need that evidence.", { source: "ws-browser" })
  ]),
  interviewSkill("ws-delivery", "WebSocket commands, acknowledgments, and reconnect", 15, "websocket", "ws-browser", "1:12", [
    interviewQuestion("The socket closed after send", "The browser sent a create-order command. Its socket closed before it received application acknowledgment. What does the browser know?",
      "The outcome is uncertain. Use a stable command ID and resolve or retry against the same logical command.",
      "The command definitely failed because no reply arrived.", "A handler can commit then lose its response.",
      "Call send again with a new ID to avoid transport duplication.", "A new identity can repeat the business effect.",
      "A successful local send queues data. Application acknowledgment needs a documented durability boundary.",
      "Test a crash immediately after database commit and verify that the retry returns the original result."),
    interviewQuestion("Reconnect is not a session replay protocol", "The browser constructs a new WebSocket after failure. The server’s subscription was connection-local. What should the browser send?",
      "Re-establish authorized subscriptions with their last applied revisions. Replay retained changes or use snapshots under the application contract.",
      "Nothing. The browser includes WebSocket Last-Event-ID automatically.", "Browser WebSocket does not implement the SSE reconnect bookmark.",
      "Only its old TCP connection ID.", "Connection identity cannot restore subscriptions or replay positions on a different server.",
      "Define reconnect, resubscription, replay, and command retry as explicit application protocol features.",
      "Use capped backoff with jitter and revalidate access after reconnect."),
    interviewQuestion("Ordered sockets, conflicting edits", "Two users change the same document over separate sockets. Both rely on in-order delivery within their own connection. What is missing?",
      "Shared document revision and a conflict policy, such as a sequencer, OT, or a well-defined CRDT.",
      "A timestamp generated on each browser is always enough to serialize edits.", "Client clocks can differ, and timestamps alone do not define merge semantics.",
      "TCP on both sockets provides one total order across users.", "Independent connections have separate ordering guarantees.",
      "Transport order does not resolve concurrent business operations across independent clients.",
      "Test concurrent edits based on the same revision and reconnect with stale state. Verify output convergence or explicit conflict rejection.")
  ]),
  interviewSkill("pressure", "Backpressure and capacity", 15, "operations", "ws-buffer", "p:6", [
    interviewQuestion("How fast does the queue fill?", "A sender queues 1,000 × 500-byte updates/s for a client that drains 100 updates/s. Starting empty, how long to fill 256 KiB?",
      "About 0.58 seconds at 450,000 bytes/s net growth.",
      "About 5 seconds because the client eventually drains 100/s.", "Measure net growth: 900 updates/s times 500 bytes, not the drain rate alone.",
      "It cannot fill because TCP has flow control.", "Transport flow control does not bound an independent application queue.",
      "256 × 1,024 ÷ 450,000 ≈ 0.58 seconds, before overhead.",
      "Bound both bytes per client and total queued bytes. Coalesce state or disconnect and replay durable events."),
    interviewQuestion("bufferedAmount is zero, but inbound work piles up", "A WebSocket dashboard sees browser bufferedAmount at zero while inbound messages overwhelm its UI. Why?",
      "bufferedAmount measures queued outbound application bytes. Add a separate inbound scheduling or flow-control policy.",
      "Zero proves the browser is keeping up in both directions.", "The metric only describes data queued through send.",
      "Raise the network send buffer so the UI receives fewer work items.", "Buffer capacity does not control application processing speed.",
      "Measure arrival rate, applied revision and render latency separately from outbound sends.",
      "Batch or coalesce updates and use an application credit or acknowledgment protocol when each message must be processed."),
    interviewQuestion("The queue treats ticks and trades as disposable", "One slow WebSocket client receives latest-price ticks and audit-required trades on the same connection. The queue drops its oldest item on overflow. What change is essential?",
      "Use separate delivery policies. Coalesce replaceable prices; retain trades and resume from a verified sequence if disconnected.",
      "Keep dropping the oldest item because the newest trade supersedes all prior trades.", "Trades are distinct facts under the audit requirement.",
      "Remove the queue limit to preserve everything in RAM.", "Sustained overload then becomes an unbounded memory failure.",
      "Overload handling must reflect which messages can be replaced and which must be replayed.",
      "Test expiry, duplicate replay, and bounded fleet memory with many slow clients at once.")
  ]),
  interviewSkill("security", "Authentication, authorization, and lifecycle", 15, "operations", "ws-origin", "p2:11", [
    interviewQuestion("Cookie authentication at the upgrade", "A cookie-authenticated browser WebSocket verifies the session but accepts any Origin. Which defense belongs in the gateway?",
      "Check allowed origins where appropriate, authenticate the caller, and authorize each sensitive subscription or command.",
      "Use wss only; TLS validates the page’s Origin and grants access.", "TLS secures the connection. It does not authorize an application operation or origin.",
      "Treat a valid Sec-WebSocket-Key as a user credential.", "The key participates in the handshake, not user identity.",
      "Separate transport security, browser origin policy, and resource authorization.",
      "Test the gateway with permitted and unpermitted origins and with a valid user requesting a resource outside their scope."),
    interviewQuestion("A permission change during a live stream", "A user opened a job’s SSE stream while authorized. Access is revoked five minutes later, but the open stream keeps delivering events. What is missing?",
      "A lifetime authorization policy with revocation handling or bounded revalidation.",
      "Only a larger heartbeat interval.", "Heartbeats keep an idle response alive. They do not change authorization.",
      "Only a query parameter with the user ID.", "Client input is an identity hint, not proof of current permission.",
      "Long-lived streams can outlive the policy decision made at connection time.",
      "Test revocation while the client is connected and while it reconnects with a stored cursor."),
    interviewQuestion("A bearer token header through native EventSource", "A browser client must attach a custom Authorization header to a cross-origin streaming GET. Can the native EventSource constructor set it?",
      "No. Use an appropriate cookie-based design with correct CORS, or use fetch with an SSE parser and explicit resume.",
      "Yes, with the constructor’s headers option.", "Native EventSource has no custom headers option.",
      "Yes, by writing Authorization inside the SSE response body.", "A response event field cannot add a header to the preceding request.",
      "Choose authentication and streaming APIs together. An automatic browser reconnect and a fetch-based retry have different responsibilities.",
      "Verify credential isolation, authorization and CORS. Avoid long-lived credentials in URLs that may be logged.", { source: "sse-api" })
  ]),
  interviewSkill("selection", "Transport selection and fan-out architecture", 15, "http-exchange", "sse-api", "1:12", [
    interviewQuestion("Job progress and occasional Cancel", "The server sends frequent progress, and the user rarely sends Cancel. Which architecture fits the traffic shape?",
      "SSE for downstream progress with a separate HTTP command for cancellation.",
      "Every cancel requires full-duplex WebSocket, regardless of frequency.", "Rare commands can be ordinary requests independent of the response stream.",
      "Never use SSE because the server must call the browser without a request.", "The browser opens the SSE response first. The server then writes updates into it.",
      "Use the interaction pattern, platform constraints, and replay contract to choose transport.",
      "Make Cancel idempotent and differentiate request acceptance, actual cancellation, and final UI status."),
    interviewQuestion("Copying the same consumer group everywhere", "Each SSE and WebSocket gateway joins one Kafka group. Clients can connect to any gateway, but a gateway expects every job event from that group. What must change?",
      "Add explicit routing or fan-out and a recoverable per-job view. A shared group divides partition work.",
      "Increase Kafka replication factor and each gateway obtains a live copy.", "Replication protects broker data. It does not broadcast to group members.",
      "Use WebSocket so the group broadcasts to all sockets.", "Switching browser transport does not change Kafka assignment semantics.",
      "Broker distribution, gateway ownership and browser subscriptions are distinct mappings.",
      "Test an update whose Kafka partition owner differs from the gateway with the waiting client.", { source: "design", section: "replay" }),
    interviewQuestion("Reconnecting a screen does not recover the worker", "A gateway simultaneously owns an SSE connection and runs the long job in memory. It dies. The replacement replays through 70% and then stays silent. What is missing?",
      "Durable job ownership, checkpointing or safe restart with an idempotent worker policy, separate from delivery recoverability.",
      "More WebSocket Pings to restart the worker.", "Transport heartbeat does not re-create crashed application work.",
      "A longer SSE response timeout.", "The underlying work stopped, independent of HTTP timeouts.",
      "Persist progress and give workers an independent recovery contract. A browser connection is not the source of job ownership.",
      "Fail gateways and workers separately. Verify terminal state, stuck-job alerting and cancellation with duplicate attempts.", { section: "replay" })
  ])
);

const realtimeDesignInterviews = [
  {
    id: "replay", title: "Find the race after gateway C fails",
    prompt: "C sends 102 and dies mid-103. D retrieves history through 104, then subscribes to Pub/Sub. During that gap, 105 is published. Design authorized, gap-free replay and recovery after retention expires.",
    skills: ["gateway", "replay", "cursor"],
    rubric: ["Distinguish the last complete SSE block from server flush and browser processing. Trace reconnect through D.", "Persist before publish and tail a retained log, or subscribe first and merge with history. Deduplicate and define an authorization scope.", "Use a snapshot bound to its revision after expiration. Drill a publish at the handoff and measure backlog and time to first fresh update."]
  },
  {
    id: "wire", title: "Debug intermittent SSE event loss through a proxy",
    prompt: "Direct traffic is smooth. Proxied traffic arrives in bursts, and a JSON event disappears on disconnect. The owner proposes checking only controller logs. Design an experiment and identify where fixes belong.",
    skills: ["framing", "infrastructure", "gateway"],
    rubric: ["Trace bytes from Spring flush through intermediaries to the browser, and distinguish incomplete framing from buffering.", "Test a partial final event, UTF-8 split and idle versus maximum duration through the real route.", "Use write, ingress and client timestamps. Fix the actual buffering layer or parser and verify time to first event."]
  },
  {
    id: "editor", title: "Keep edits correct after an uncertain WebSocket disconnect",
    prompt: "A collaborative editor has two concurrent writers. One edit commits, the server dies before acknowledging it, and the browser retries on D. The team trusts WebSocket ordering. Redesign the command and replay contract.",
    skills: ["ws-delivery", "replay", "security"],
    rubric: ["Define a durable command identity, authoritative revision and conflict policy across independent sockets.", "Handle commit-before-ack with deduplication and specify what acknowledgment proves. Restore authorized subscriptions with last applied revisions.", "Test two concurrent edits, a lost acknowledgment, revocation during reconnect and expired history."]
  },
  {
    id: "pressure", title: "Bound the queue without hiding an audit event",
    prompt: "100,000 streams carry high-rate replaceable metrics and audit events. A stalled client can block the UI and a deploy makes many peers return simultaneously. Redesign the connection tier for load and correctness.",
    skills: ["pressure", "gateway", "selection"],
    rubric: ["Calculate payload egress, per-client queue growth and reconnect work independently. Include survivor capacity.", "Coalesce metrics, preserve audit history and define disconnect/resume thresholds and replay policy.", "Exercise slow readers, correlated reconnects and replica failure. Separate application progress from transport liveness."]
  },
  {
    id: "auth", title: "Revoke a live subscription without losing recoverability",
    prompt: "Both EventSource and WebSocket endpoints are cookie-authenticated. A user loses room access while connected and later reconnects with an old cursor. Protect delivery and explain credentials, origin, and session lifetime.",
    skills: ["security", "cursor", "ws-wire"],
    rubric: ["Separate TLS, browser origin policy, identity and resource authorization. Check subscription and replay on reconnect.", "Handle already-open connections through revocation or bounded revalidation and protect cursor scope.", "Test data release before and after the policy change, with a different-origin client and credential expiry."]
  },
  {
    id: "fit", title: "Choose the simplest transport that fits three products",
    prompt: "Design job progress with rare Cancel, an interactive editor, and an AI response that streams after a POST. Compare polling, SSE, fetch streaming and WebSocket. Explain what changes if results must survive refresh.",
    skills: ["selection", "cursor", "ws-delivery"],
    rubric: ["Trace traffic in each direction and justify the choice without assuming every live product needs full duplex.", "Separate transport resume, durable job ownership and application state. Cover a streamed POST and an EventSource job endpoint.", "Specify the recovery and measurement plan for each product and identify where an alternative reduces complexity."]
  }
];
