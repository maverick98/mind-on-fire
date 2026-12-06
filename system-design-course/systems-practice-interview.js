function practiceStudy(lessonHref, lessonTitle, pdfFile, pdfPage, pdfTitle) {
  return { lessonHref, lessonTitle, pdfFile, pdfPage, pdfTitle };
}

function practiceSkill(id, title, lesson, questions) {
  return { id, title, ...practiceStudy(...lesson), questions: questions.map(question => interviewQuestion(...question)) };
}

const performanceDiagnosisPractice = {
  name: "Performance Diagnosis", back: "performance-diagnosis.html#practice",
  skills: [
    practiceSkill("saturation", "Diagnose resource saturation", ["performance-diagnosis.html#triage", "Start with the symptom and test saturation", "perf-method", 57, "Systems Performance · USE method"], [
      ["Low CPU and a long wait", "Checkout traces show 650 ms before JDBC connection acquisition and 25 ms in SQL. What should you measure first?",
        "Connection pool waiters and hold times by request type.",
        "Increase the database CPU quota.", "The observed delay is before the database gets the statement. Check access to the connection as its own constrained resource.",
        "Profile the web handler’s active instructions.", "The missing time was spent waiting. An on-CPU profile does not account for blocked wall time.",
        "The trace places most of the delay at a queue boundary.", "Review whether transactions hold connections during remote calls."],
      ["Forty percent CPU and high p99", "Many instances show 40% average CPU while one event loop delays unrelated streams. What is the strongest next observation?",
        "Measure per-thread run-queue delay and blocked stacks or event-loop lag in the affected instances.",
        "Conclude the process is unsaturated because CPU is below 50%.", "The average can hide one thread or one CPU quota and says little about dependency waits.",
        "Add servlet threads until median latency falls.", "More threads can increase contention and do not explain the original wait.",
        "The correct denominator is the resource involved in the symptom.", "Check lock, socket, and scheduler waits before changing pools."],
      ["A profile widens during an outage", "At the same 400 requests/s, crypto widens from 10% to 30% of sampled on-CPU time while total CPU falls from two cores to 0.5 core-equivalent. Which inference is justified?",
        "Approximate crypto CPU demand fell from 0.20 to 0.15 core-equivalent. Investigate off-CPU delay for the added wall time.",
        "Crypto consumed three times the CPU time.", "Width is a share of the selected samples, and the total on-CPU population changed.",
        "Crypto was unchanged because throughput stayed at 400 requests/s.", "Equal completions per second do not establish equal per-operation CPU cost.",
        "Compare absolute resource demand across matched windows before blaming a stack.", "Collect blocked and scheduler delay evidence.",
        practiceStudy("performance-diagnosis.html#profiling", "Separate on-CPU execution from off-CPU waiting", "perf-cpu", 64, "Systems Performance · CPU stack profiling")]
    ]),
    practiceSkill("sampling", "Measure through biased telemetry", ["performance-diagnosis.html#sampling", "Sample traces without losing the denominator", "obs-sample", 15, "Observability Engineering · inclusion rates"], [
      ["Recover the denominator", "The collector keeps every error and samples 1% of successes. You kept 50 errors and 100 successes. What error fraction does the weighted count estimate?",
        "About 0.50%, using about 10,000 successes and 50 errors.",
        "33.3%, since 50 of 150 sampled events failed.", "Those two kinds of requests had different admission probabilities. The sample is intentionally skewed.",
        "5%, since success sampling inflates the error rate by 100.", "Correct the two population counts first. Dividing or multiplying the observed percentage cannot repair the denominator.",
        "Divide the count in each group by its inclusion probability before forming the fraction.", "Prefer a full counter for a measurable reliability promise."],
      ["The sample says 60% failed", "After deploying tail sampling for failures and slow traces, the dashboard reports 60% failed. Unsampled request counters show 0.3%. What changed?",
        "Trace selection changed the sample population. Use complete counters for the service indicator and sampled traces for diagnosis.",
        "The full counters lost around 60% of failures.", "Trace retention alone provides no evidence about counter accuracy.",
        "Recalculate using 60% divided by the configured head sampling ratio.", "Tail selection depends on observed outcomes. One global ratio cannot repair outcome-dependent selection.",
        "Tail sampling can intentionally retain the events needed to debug a low failure rate.", "Track dropped telemetry separately from dropped user requests."],
      ["A collector outage removes probabilities", "Your pipeline used adaptive per-tenant sampling. A failure lost inclusion-rate metadata and dropped incomplete traces during a burst. Can the remaining trace set establish the fleet error rate?",
        "No reliable fleet estimate from those traces alone. Recover unsampled counters or report the coverage gap.",
        "Use inverse weights based on the average of normal inclusion rates.", "Inclusion in the failed window depends on tenant and collector state. The normal average is not the probability for these events.",
        "Only complete traces count, so the failure fraction of that set is unbiased.", "Completion can correlate with request duration, incidents and collector behavior.",
        "Missing data and outcome-dependent selection can compound.", "Test the telemetry pipeline under pressure and retain time-windowed loss counts."]
    ]),
    practiceSkill("load", "Distinguish offered load from completed work", ["performance-diagnosis.html#load", "Benchmark without concealing the busy period", "perf-bench", 38, "Systems Performance · active benchmarking"], [
      ["One user, one outstanding request", "A virtual user always waits for completion before sending another request. What happens to offered load when service time rises?",
        "That user sends fewer requests per second, even when its nominal target is unchanged.",
        "The offered rate is identical because the test has the same user count.", "Fixed user count and fixed arrival rate describe different workloads.",
        "The server necessarily receives every arrival that the baseline scheduled.", "Waiting for completion removes independent arrivals during a slow period.",
        "Decide whether external arrivals or interactive users answer the production question.", "Instrument actual starts and completions in both tests.",
        practiceStudy("performance-diagnosis.html#load", "Benchmark without concealing the busy period", "alg-system", 51, "Harchol-Balter · open and closed workloads")],
      ["Same p99, fewer requests", "During a burst the closed-loop p99 stays near 60 ms, while open-loop p99 exceeds one second. The closed generator issued fewer requests. What explains the difference?",
        "It reduced demand when responses slowed, hiding queueing that an independently arriving workload would see.",
        "The open-loop runs have a broken server because only open-loop tests should show constant latency.", "The workload is independent of completion. Requests can queue even with the same service time distribution.",
        "Compare only completed requests within the burst and drop late completions.", "Completion-only cohort selection can discard the worst affected requests.",
        "Retain intended timestamps and account for requests scheduled within the measurement window.", "Run both models with the same service fixture.",
        practiceStudy("performance-diagnosis.html#load", "Benchmark without concealing the busy period", "alg-system", 51, "Harchol-Balter · open and closed workloads")],
      ["Your load generator falls behind", "An open-loop driver is CPU-limited. It records actual sends 200 ms after intended sends and reports only actual-send-to-response. Which check matters most?",
        "Report intended-arrival-to-completion and scheduler lateness separately. Fix generator capacity before claiming a target offered rate.",
        "Treat the delayed starts as measured server queue time.", "The 200 ms gap occurred on the generator. It is not evidence of server-side waiting.",
        "Delete all late sends to preserve the specification of a fixed-rate test.", "That discards the periods where the generator failed and hides the coverage gap.",
        "A scheduler deadline must be observed as well as configured.", "Check load generator CPU, outstanding work, and the offered target."]
    ]),
    practiceSkill("queueing", "Reason about shared worker queues", ["performance-diagnosis.html#pools", "Predict queueing with more than one worker", "alg-system", 284, "Harchol-Balter · M/M/c steady state"], [
      ["What is a stable offered rate?", "Exactly two independent workers each serve 10 jobs/s in an M/M/c model. Which rate permits the unlimited shared queue’s steady state?",
        "15 jobs/s, because offered load is below total capacity 20 jobs/s.",
        "20 jobs/s, because offered and service rates exactly balance.", "The stationary tail requires strict headroom. At equality the geometric weights cannot be normalized.",
        "22 jobs/s, because each worker can take turns.", "Distributing work cannot create service capacity beyond the two workers.",
        "Stability permits a stationary model. It supplies no latency target by itself.", "Check how close to the capacity limit the workload operates."],
      ["The split queues cost more", "The model gives 229 ms mean response for a shared queue versus 400 ms for two randomly split queues at the same capacity. Why?",
        "A free worker can pull the oldest waiting job from the shared queue instead of sitting idle while the other queue accumulates work.",
        "The shared worker can process both jobs at once.", "A worker still handles one job at a time. The benefit is allocating idle capacity across queued work.",
        "Both queues must give equal averages because λ and total μ are equal.", "Assignment changes the state distribution and changes how often idle capacity coexists with waiting jobs.",
        "Service capacity and queue topology are separate design choices.", "Compare affinity, warm cache effects and recovery before replacing sharded queues."],
      ["Reusing a mean after a workload change", "Hold λ and mean service time fixed, but mix very short hits with rare long misses. Can you still quote the M/M/c wait bound from the homogeneous exponential model?",
        "Treat it as a reference. The new service distribution and possible dependencies require measurement or a different model.",
        "Yes, stability and mean wait are both functions of utilization alone.", "Utilization is not sufficient to recover the wait distribution. The service-time shape and dispatch policy matter.",
        "Undo the mix by reporting the arithmetic mean of each group’s p99.", "Combining percentiles does not give a fleet percentile. Aggregate appropriately weighted observations or buckets.",
        "Model assumptions matter precisely when workload classes differ.", "Track queue age and latency by class before changing the pool."]
    ])
  ],
  designs: [{
    id: "checkout-tail", title: "Find the missing 700 milliseconds",
    prompt: "The new checkout release has rising p99, flat fleet CPU, and fewer traces during the incident. Design a diagnosis that separates event-loop blocking, a JDBC queue, and collector backpressure. Include a workload plan and a rollback criterion.",
    skills: ["saturation", "sampling", "load"],
    coverage: [
      [["telemetry or exporter drops", /\b(?:collector|exporter|telemetry)[^.\n]{0,45}(?:drop|loss|backpressure)|\bdropped\s+(?:spans|traces|telemetry)/i]],
      [["open-loop or independently scheduled load", /\b(?:open.loop|independent(?:ly)?\s+(?:scheduled|arrivals)|fixed.rate arrivals)\b/i]],
      [["a canary or rollback criterion", /\b(?:rollback|roll back|canary|revert|abort the rollout)\b/i]]
    ],
    rubric: ["State comparable request cohorts and a user-visible metric. Track pool wait, off-CPU time, and exporter drops.", "Use a synthetic baseline plus an open-loop burst with offered and completed request counts.", "Give a bounded canary or rollback criterion and specify what evidence falsifies your leading hypothesis."]
  }]
};

const compilerGraphPractice = {
  name: "Compiler and Graph Foundations", back: "compilers-and-graphs.html#practice",
  skills: [
    practiceSkill("frontend", "Separate compiler front-end stages", ["compilers-and-graphs.html#front-end", "From characters to a valid program", "compiler3", 1, "NPTEL compiler design outline"],
      [
      ["Token versus type", "The input has recognized tokens and balanced parentheses. It adds a string field to a number under a numeric-only rule. Which stage owns that error?",
        "Semantic analysis and type checking.",
        "The lexer, because the fields are characters.", "The lexer successfully produced tokens. A type rule applies to the meaning of a parsed expression.",
        "The parser, because it recognizes plus.", "The grammar can permit addition syntactically even when the argument types make it invalid.",
        "In a typed query pipeline, syntax and semantic validation fail at different boundaries.", "Report the operand location and the expected type."],
      ["The authorized syntax tree", "A public query parser accepts field names and operators from an ordinary grammar. A valid expression names a private field. Where should the architecture reject it?",
        "During scoped semantic validation of fields and operators, independently of parameter binding.",
        "During tokenization, by rejecting the whole token category identifier.", "Identifiers are valid syntax. The decision depends on the tenant’s schema and policy context.",
        "During value binding, because placeholders authorize field names.", "Binding values does not grant authorization for identifiers, fields or operations.",
        "A grammar describes structure. Access rules need context and an enforcement point.", "Check a valid public field and a valid-looking denied field in the same grammar."],
      ["A rolling change makes plans unsafe", "A worker resolves authorized schemas and fields when compiling a saved filter. The execution service later accepts the plan while the schema and policy have changed. Which improvement addresses the gap?",
        "Bind plans to their schema and authorization contract. Revalidate or invalidate when the relevant version or principal changes.",
        "Discard source spans during lexing to avoid leaking private field names.", "Error presentation can protect sensitive details, but deleting positions does not protect execution against a stale plan.",
        "Use a stronger numeric type for literal values.", "A numeric representation cannot reauthorize an expression or invalidate cached name resolution.",
        "A plan’s validity depends on the environment that supplied its meaning.", "Test revoked access and rolling schema upgrades with warm plan caches."]
    ]),
    practiceSkill("ssa", "Track predecessor values and observable effects", ["compilers-and-graphs.html#ir", "Intermediate representation, control flow, and optimization", "compiler4", 2, "NPTEL · control flow and SSA"],
      [
      ["Which value reaches the merge?", "The accepted branch sets fee_1 to 7 and the rejected branch sets fee_2 to 2. The accepted branch runs. What is the merged fee?",
        "7. The φ result takes the value on the accepted predecessor edge.",
        "2, because the merge chooses the smaller value.", "SSA merge values depend on control flow. Their magnitudes do not affect selection.",
        "9, because both definitions reach the same block.", "Only one incoming predecessor is traversed for this execution.",
        "A φ function joins definitions without executing both branches.", "Use the lab to change the fee while holding the predecessor fixed."],
      ["Folding the branch changes the graph", "The optimizer proves the predicate is always true and the rejected branch is unreachable. What is allowed for pure arithmetic on the rejected path?",
        "Remove its edge and unreachable block, then simplify the φ node to the accepted input.",
        "Keep the rejected input live forever because SSA has one definition per value.", "SSA naming is a representation rule, not a rule requiring unreachable definitions to be kept.",
        "Add both fees together so the removed branch still has a contribution.", "The rejected contribution was never part of ordinary executions.",
        "Reachability and side effects are separate checks an optimizer must establish.", "Inspect the control-flow graph before and after constant propagation."],
      ["Dead result, live side effect", "A call’s return value has no uses. The call appends an audit record and can throw. Which removal is valid?",
        "Remove the unused destination if safe, but retain the call unless its observable effects can be ruled out.",
        "Remove the whole call because the SSA result is dead.", "Liveness of a return value does not prove the operation is effect-free.",
        "Move the call into the unexecuted branch while keeping the result type.", "That changes when external effects and exceptions occur.",
        "Optimizers must preserve effects and exceptions required by the language or system.", "Use an observable-effect test along with a value test."]
    ]),
    practiceSkill("graphs", "Select a path algorithm and bound graph work", ["compilers-and-graphs.html#traversal", "Graph traversal and the cost of a useful query", "graph-ud", 49, "Sedgewick and Wayne · BFS proof"],
      [
      ["Fewest hops or lowest cost?", "A→B costs 100. A→C costs 2 and C→B costs 2. BFS picks the one-hop path. What should a nonnegative cost search return?",
        "A→C→B, cost 4. Use an algorithm such as Dijkstra’s.",
        "A→B, because every BFS path is shortest under any weighting.", "The BFS proof minimizes the number of edges. It makes no claim about arbitrary edge weights.",
        "Both routes cost the same because they have the same endpoints.", "Costs apply to edges and accumulate along the selected route.",
        "Choose the graph’s objective before choosing the algorithm.", "Test an unweighted case and a case where minimizing hops conflicts with cost."],
      ["Linear runtime at a hub", "A BFS from one account crosses a device with a million associations. Why can a linear-time traversal still miss the deadline?",
        "Its bound is linear in the explored vertices and edges, and the reachable frontier can be enormous.",
        "Linear complexity means each query touches only the source node.", "The input to the runtime bound is the reachable graph, not just the lookup key.",
        "Replace BFS with DFS and it will always find the shortest-hop answer faster.", "DFS does not provide shortest-hop guarantees, and can explore large irrelevant regions.",
        "A useful query needs both an algorithmic guarantee and a bounded production expansion.", "Measure degree skew and cap the relationship and hop policy."],
      ["Filtered expansion changes correctness", "A fraud query traverses an unauthorized node and filters its ID out only from the returned results. What concern remains?",
        "Reachability and timing can depend on unauthorized edges or nodes. Define traversal policy, validate it at expansion, and verify the visible graph.",
        "There is no problem because BFS visits each vertex once.", "The correctness statement is about hop distances in the chosen graph. It does not authorize the graph itself.",
        "Switch to weighted shortest paths so the privacy concern disappears.", "Path cost does not remove information that depends on inaccessible topology.",
        "The security boundary defines the graph the algorithm is allowed to explore.", "Test a graph whose only route crosses a denied relationship."]
    ]),
    practiceSkill("dag", "Schedule dependency graphs under failure", ["compilers-and-graphs.html#dependencies", "DAGs, cycles, and failure-aware scheduling", "graph-d", 46, "Sedgewick and Wayne · topological order proof"],
      [
      ["Calculate the critical path", "Extract takes 3 s. Render (8 s) and index (2 s) follow extract in parallel. Publish takes 1 s and waits for both. With two workers and no overhead, when can publish finish?",
        "At 12 s. The longest dependency branch runs through render.",
        "At 14 s, the sum of all task durations.", "The independent render and index tasks can overlap on different workers.",
        "At 11 s, when render finishes.", "Publish has a duration after its prerequisites finish.",
        "Topological validity and elapsed time are different properties.", "Compare the one-worker and two-worker traces."],
      ["The index event arrives twice", "Publish waits for render and index. The queue sends two index-complete events before render finishes. How should dependency readiness advance?",
        "Record completion once per run, prerequisite and valid attempt, and advance only after both distinct prerequisites complete.",
        "Decrement the remaining-count field for all deliveries.", "Repeated delivery of one prerequisite would open the publish gate early.",
        "Mark the whole dependency graph cyclic.", "A repeated event is a delivery issue. A cycle comes from the graph’s edges.",
        "A counter is valid only if its updates preserve the identity and version of the prerequisite.", "Inject a duplicate and a completion from a stale worker."],
      ["No task is runnable", "A production planner shows no ready tasks. Some tasks are running, others exhausted their retries. Is this proof of a dependency cycle?",
        "No. Check the static dependency graph separately and inspect running, failed, and blocked states.",
        "Yes. A topological algorithm always treats any empty ready set as a cycle.", "The static-cycle test assumes remaining vertices and completion of all available removals, not a runtime execution state.",
        "Yes, unless adding worker slots fixes it.", "Capacity changes cannot repair a real cycle and may not fix failed prerequisites.",
        "Static feasibility and runtime readiness need distinct evidence.", "Describe why each task is blocked and whether the graph is acyclic."]
    ])
  ],
  designs: [{
    id: "recoverable-pipeline", title: "Schedule a pipeline that survives duplicate completion",
    prompt: "Design an extract, render, index, and publish pipeline. One branch fails twice, a stale worker later reports success, and a new configuration accidentally introduces a cycle. Explain validation, critical path, recovery, and telemetry.",
    skills: ["dag", "graphs", "ssa"],
    coverage: [
      [["cycle detection or graph feasibility", /\b(?:cycle|cyclic|acyclic|topological|kahn|strongly connected)\b/i]],
      [["stale attempts or completion versions", /\b(?:lease|fencing|stale|attempt|versions?|generations?)\b/i]],
      [["an observable effect or durable output", /\b(?:effects?|idempotent|deduplicat\w*|durable|output)\b/i]]
    ],
    rubric: ["Validate the graph before execution and show the critical path and worker limit.", "Track run and prerequisite identity, version completions, and keep readiness durable across restart.", "Use observable effects to explain why marking output complete and retrying the work need different safeguards."]
  }]
};
