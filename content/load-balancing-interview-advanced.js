loadBalancingInterviewSkills.push(
  interviewSkill("regions", "DNS, zones, and regional failover", 6, 2, "lb-frontend", "s:11", [
    interviewQuestion("Healthy in steady state, overloaded after zone loss", "Three equal zones can each sustain 1,200 requests/s, and total peak is 2,700/s. How much demand exceeds surviving capacity after one loss?",
      "300 requests/s before any extra reserve.",
      "None, because average load is 900/s per zone.", "That average assumes all three zones remain usable.",
      "Exactly 900 requests/s, because one zone is lost.", "The remaining zones can absorb some redirected work up to their own capacities.",
      "Two survivors provide 2,400/s of capacity, 300/s less than peak.",
      "Provision at least 1,350/s per survivor under symmetry, then add warming, replay and skew reserve."),
    interviewQuestion("DNS failover cannot fence old writes", "DNS stops advertising region A. A client retains its existing connection and keeps writing while B is promoted. What maintains exclusive write authority?",
      "A fence or authoritative ownership check at the data layer. Routing policy alone cannot enforce exclusivity.",
      "A shorter DNS TTL immediately closes every live connection.", "Existing sockets do not re-resolve DNS for every request.",
      "Both regions can accept writes if they share the same hostname.", "A hostname does not coordinate writes across independent authorities.",
      "Traffic movement is not the same as write ownership.",
      "Prove old writers are fenced before promotion and reconcile commands whose outcome was unknown.", { section: 1 }),
    interviewQuestion("Equal zone routing on unequal capacity", "Zone A sustains 1,500/s, B 500/s. An isolated routing policy sends half of 1,600/s to each. The aggregate capacity is 2,000/s. What happens?",
      "B is overloaded by 300/s while A has spare capacity. Change routing weights or cross-zone access, then test failure capacity.",
      "Both zones are healthy because 1,600 is below 2,000.", "Aggregate capacity cannot repair uneven routing.",
      "Increase connection duration so each zone receives fewer incoming requests.", "Longer connections do not by themselves redistribute work between zones.",
      "Capacity must match each selection boundary, not just the global sum.",
      "Balance routing with availability, locality and data transfer cost. Test which survivors can absorb the full load.")
  ]),
  interviewSkill("trust", "TLS, forwarded headers, and trust boundaries", 7, 2, "lb-forwarded", "p2:11", [
    interviewQuestion("Encrypted to which endpoint?", "The browser sees HTTPS at the load balancer. The backend listener receives plaintext. Is that consistent?",
      "Yes. TLS can terminate at the frontend. The backend hop has a separate transport policy.",
      "No. HTTPS guarantees every hop is encrypted automatically.", "A browser validates the endpoint of its TLS session, not subsequent hops.",
      "Only if the browser certificate is invalid.", "Certificate validity on the first hop says nothing about transport on the next.",
      "Termination and backend encryption are separately configured.",
      "Verify both endpoints’ certificates and one or both TLS connections during rotation.", { section: 1 }),
    interviewQuestion("The origin trusts a header the client controls", "An origin uses forwarded client address for a restricted action. It accepts the leftmost supplied header from any peer. What design change is needed?",
      "Restrict which intermediaries can assert that metadata and normalize or strip untrusted input at the appropriate boundary.",
      "Use the leftmost value because first always means genuine.", "An untrusted caller can supply values unless a trusted edge deliberately cleans or interprets them.",
      "Trust any supplied value if the frontend speaks TLS.", "TLS protects the transport to that endpoint, not the semantics of caller-provided headers.",
      "Forwarded metadata is an assertion under a known trust chain, not a universal proof of client identity.",
      "Document trusted hops and independently authorize the action. Verify direct-origin access is restricted."),
    interviewQuestion("Upstream TLS without peer validation", "A frontend re-encrypts upstream traffic but accepts any presented backend certificate. Which guarantee is still missing?",
      "Backend identity. Enforce appropriate verification of the expected upstream identity.",
      "Client-side HTTPS because both TLS sessions must share one certificate.", "A full proxy uses independent connections with independent identities.",
      "The Forwarded header, which by itself establishes origin identity.", "Request metadata does not validate the TLS peer.",
      "Encryption to a peer and confidence that it is the intended peer are separate requirements.",
      "Test invalid and expired origin certificates with a controlled test endpoint before rotating production certificate policy.", { section: 1 })
  ]),
  interviewSkill("observability", "Queueing, metrics, and diagnosis", 8, 2, "lb-overload", "p:6", [
    interviewQuestion("What does Little’s Law estimate?", "In a stable tier, 2,000 requests/s complete with mean time in system 150 ms. What is the average in-flight count?",
      "About 300.",
      "About 3,000.", "Convert 150 ms to 0.15 seconds before multiplying by requests per second.",
      "Exactly 300 at p99.", "Little’s Law estimates means, not a tail percentile or a constant instantaneous count.",
      "Throughput times average time in the system gives a mean concurrency estimate under the stated stability assumptions.",
      "Measure actual queue and tail distribution separately. For ongoing overload, estimate net backlog growth instead."),
    interviewQuestion("A dashboard hides the failing backend", "Client responses are mostly 200. Upstream C fails often and each new request retries on D. Which metrics show the hidden problem?",
      "Attempt-level upstream statuses, retry counts, target identities and their contribution to latency and work.",
      "Only final 200 and 500 counts.", "A successful retry can conceal the first failure and added work.",
      "Only the number of current healthy instances.", "Target membership alone says little about the attempts users experience.",
      "An end-to-end request and an upstream attempt are separate observations.",
      "Correlate a request ID to multiple attempts, monitor replacement capacity and expose retry volume.", { section: 1, source: "lb-datacenter" }),
    interviewQuestion("A giant backlog that cannot meet the deadline", "Arrivals are 1,200/s and service fell to 900/s for 20 seconds. Service then rises to 1,500/s. Most requests have a five-second deadline. What should you do with the backlog?",
      "About 6,000 accumulated and need about 20 seconds to drain on surplus. Cancel expired work and selectively shed or degrade.",
      "Hold everything until it eventually finishes because it costs only four seconds.", "Dividing by 1,500 ignores continuing arrivals; only 300/s clears the backlog.",
      "Increase the queue to preserve all SLA outcomes.", "Expired work can consume capacity while producing no usable response.",
      "Model backlog growth and recovered surplus, then compare each waiting request to its usable deadline.",
      "Add admission and queue-age limits. Test traffic bursts, retries and survivor capacity.")
  ]),
  interviewSkill("design", "Design tradeoffs and local experiments", 9, 2, "proxy-upstream", "s:12", [
    interviewQuestion("Where is the retry line?", "In the local lab, GET fails upstream before headers. In another case an SSE target fails after 200 and 102 are forwarded. Which failure can a normal proxy repair by selecting a new target inside the same client request?",
      "Only the eligible pre-header GET failure, under the configured retry policy.",
      "Both. Proxy retries can replace any already-delivered bytes.", "Previously emitted response bytes cannot be withdrawn.",
      "Neither. Load balancers can balance only TCP flows.", "An HTTP-aware proxy can make per-request upstream choices before commitment.",
      "An ordinary retry and application resume solve different failure boundaries.",
      "Run both lab modes and compare upstream attempts, browser event IDs and response status."),
    interviewQuestion("A load balancer with an in-memory-only cursor", "A service relies on sticky sessions and stores SSE event history only inside the selected backend. The team calls the design highly available. Which proof is missing?",
      "A replacement can authenticate the client and reconstruct recent history or a versioned snapshot after the old process is lost.",
      "A longer stickiness cookie proves process state survives.", "A cookie preserves routing preference, not backend memory.",
      "HTTP/2 automatically distributes the cursor across replicas.", "HTTP multiplexes traffic. It does not replicate application state.",
      "High availability of selection differs from high availability of state.",
      "Choose a shared replay store and test a reconnect after the preferred backend dies."),
    interviewQuestion("A simpler architecture for a small status service", "A small internal service has modest requests, one region, and an existing managed L7 edge. A proposal adds an extra proxy and message broker for every status refresh. What is your decision criterion?",
      "Compare the actual requirements for routing, isolation, freshness, replay and failure capacity before adding components.",
      "Use all components because they always reduce latency.", "Every extra hop or dependency adds configuration and failure surfaces.",
      "Never use intermediaries because they cannot improve reliability.", "An intermediary can add useful routing or isolation when the workload needs it.",
      "Architecture review should establish a concrete need and measure whether an extra hop satisfies it.",
      "Start with the known requirements and test the base design. Add a broker or new tier only when evidence identifies that boundary.")
  ])
);

const loadBalancingDesignInterviews = [
  {
    id: "routing", title: "Separate incompatible traffic at a mixed-protocol edge",
    prompt: "One hostname serves APIs, HTTP/2 clients, and high-dimensional live connections. The current design hashes TCP flows and promises path routing with TLS passthrough. Find the contradictions and propose a deployment and rollout.",
    skills: ["layers", "algorithms", "trust"],
    rubric: ["Identify what each hop can observe and whether targets are selected per flow, request, or stream.", "Choose TLS termination and separate origin verification by requirement. Add routing pools for contrasting workload shapes.", "Test HTTP/2 stream distribution, WebSocket handshake behavior, and safe rollback using measured active work."]
  },
  {
    id: "canary", title: "Drain a slow canary without restarting every client at once",
    prompt: "A canary looks healthy to /live but returns many late SSE updates. Its drain does not finish because users stay connected for hours. Redesign probes, rollout and recovery.",
    skills: ["health", "streams", "observability"],
    rubric: ["Distinguish readiness from liveness and list the route’s user-facing failure signals.", "Bound existing-stream drain, stage reconnects and verify replay with retained cursors.", "Budget surviving route capacity and define regression criteria for first-event time, freshness and reconnect success."]
  },
  {
    id: "retry", title: "Stop cascading retries without losing command outcomes",
    prompt: "An edge retries each timeout twice, the API retries its database calls twice, and a downstream worker does the same. Some timed-out writes are already committed. Redesign the retry and overload policy.",
    skills: ["retries", "observability", "design"],
    rubric: ["Calculate the upper bound on retry amplification and preserve the original deadline across hops.", "Identify safe pre-header GET retries versus uncertain side effects. Use stable command IDs and a durable outcome boundary.", "Use bounded admission, track retries per attempt, and drill sink saturation and commit-before-response failure."]
  },
  {
    id: "region", title: "Prove capacity and safety after losing one zone or region",
    prompt: "Three zones share 2,700 requests/s, but each can sustain only 1,200. DNS reroutes new clients when a region fails, while the original region can still accept writes from old connections. Defend a corrected design.",
    skills: ["regions", "trust", "health"],
    rubric: ["Calculate surviving capacity and choose reserve or explicit safe shedding. Separate frontends and authority failure domains.", "Fence old writers before promotion and state the RPO and RTO under partial connectivity.", "Test delayed DNS, old socket traffic, new handshakes and degraded dependencies, and define what invalidates the plan."]
  },
  {
    id: "replay", title: "C dies after the response is committed",
    prompt: "C streams job 42 via the edge, sends event 102, and fails mid-event 103. D has no memory of the session. A teammate proposes enabling upstream retry and sticky cookies. Explain the flaw and build a viable design.",
    skills: ["streams", "design", "health"],
    rubric: ["Separate connection failure, health transition, new route, and HTTP status commitment.", "Validate Last-Event-ID against shared per-job history and catch up without a gap. Handle an expired cursor and distinguish job restart from stream resume.", "Test pre-header failure, mid-response failure, reconnect storms and authorization on D."]
  },
  {
    id: "metrics", title: "Diagnose good aggregate dashboards and bad user experience",
    prompt: "Requests are evenly distributed and overall p50 is steady. One region reports increasing p99, hidden retries, and stale progress. Propose a measurement and corrective rollout.",
    skills: ["algorithms", "observability", "retries"],
    rubric: ["Identify region- and route-specific measurements. Separate a client request, an upstream attempt, and one emitted event.", "Find whether target work, queueing, retries, or intermediary buffering caused the issue. Compare algorithms against observed rather than assumed workload.", "Propose a narrow canary, quantitative success criteria, and conditions for rollback or shedding."]
  }
];
