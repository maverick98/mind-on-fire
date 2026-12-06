const aiReliabilityPractice = {
  name: "AI Serving and Agent Reliability", back: "ai-production-lab.html#practice",
  skills: [
    practiceSkill("admission", "Budget memory and latency independently", ["ai-production-lab.html#admission", "Inference scheduling and memory admission", "llm-serving", 5, "Designing LLM Applications · K-V caching"], [
      ["Translate token count into memory", "The KV cache uses 128 KiB per retained token. What does one sequence holding 8,192 tokens cost?",
        "About 1 GiB of KV cache, before metadata and other allocations.",
        "About 1 MiB, since 128 times 8,192 is roughly a million.", "That product is measured in KiB. Divide by 1,048,576 KiB per GiB.",
        "About 8 GiB, since the layer count should be multiplied again.", "The per-token cost already covers the layers, heads, keys, and values.",
        "Reserve capacity in bytes using the actual representation and retained length.", "Then allow for weights, workspace, allocator overhead, and headroom."],
      ["GPU memory doubles but first token slows", "A larger memory budget raises admitted concurrency. First-token latency worsens while token throughput improves. Which change should you evaluate?",
        "Cap or shape concurrent prefill and measure queue, prefill, and decode separately.",
        "Use the added memory to admit every sequence until allocation failure.", "A memory ceiling does not model compute or scheduling capacity. More admitted work can worsen queueing.",
        "Fix the browser renderer, because aggregate throughput rose.", "Higher total throughput is compatible with a worse first-token experience. The first-token path must be traced.",
        "Admission has multiple resource constraints, with different user-visible signals.", "Compare long and short prompts in the same offered workload."],
      ["Capacity by average context", "16 GiB is reserved for KV. Average assigned context is 4,096 tokens at 128 KiB each. You admit 32 jobs, but eight grow to 8,192 tokens and others stay at 4,096. What fails?",
        "The jobs need about 20 GiB. Enforce a total token budget or an explicit reclamation, rejection, or reservation policy.",
        "Nothing. The original average allowed 32 sequences exactly.", "The average used for initial admission no longer bounds actual resident state.",
        "Reserve only the prompt and disable per-request limits. Decode tokens never consume KV.", "A retained generated token adds cache state in the same model.",
        "Admission needs a policy for growth after initial allocation.", "Test prefixes, decode length estimates, cancellation, and a mixed-length burst."]
    ]),
    practiceSkill("routing", "Evaluate model routing and cascades", ["ai-production-lab.html#routing", "Quantization, speculation, and model cascades", "llm-arch", 5, "Designing LLM Applications · model cascades"], [
      ["The fallback is an additional call", "The first model costs $0.002 for every request. A $0.010 fallback runs for 20%. What is expected model cost?",
        "$0.004 per request. The first call is paid even when escalation follows.",
        "$0.0036 by mixing 80% cheap with 20% expensive.", "That calculation models an up-front router that invokes only one model. A cascade pays both for escalated requests.",
        "$0.012 per request because any fallback is possible.", "That is the per-request cost of an escalated case, not the expectation under a 20% fallback rate.",
        "Account for the execution path the system actually uses.", "Check the cost and latency of the escalation cohort separately."],
      ["The cascade raises p99", "Escalation quality improves after routing borderline cases to a slower fallback. The global p99 rises. What should you look at?",
        "Measure latency by route and decision cohort, including sequential work and how much deadline remains when escalation begins.",
        "Compare the average of each model’s p99 to the end-to-end p99.", "Percentiles do not combine that way. Cascaded requests also pay both stages.",
        "Disable measurement for escalated requests because their latency is expected.", "Expected latency still counts in the user’s contract.",
        "Quality, cost, and deadline tradeoffs are joint decisions.", "Tune thresholds against calibrated correctness and latency by cohort."],
      ["Cheap-first can be costlier than routing", "On a new cohort, 95% of requests need the fallback. It costs $0.010 by itself and the mandatory first call costs $0.002. What comparison should you run?",
        "Compare direct fallback on that identifiable cohort with an expected cascade cost of $0.0115, then test quality and latency.",
        "Keep the cascade because a cheaper first model always lowers cost.", "With near-universal fallback the first call is an extra cost on almost every request.",
        "Evaluate only the 5% accepted by the cheap model to preserve a clean comparison.", "That subset excludes the expensive path that dominates the decision.",
        "Use matched cohorts and report the policy that classifies requests before spending on a cascade.", "Account for misrouting and escalation when changing the decision boundary."]
    ]),
    practiceSkill("retrieval", "Locate the retrieval or evidence failure", ["ai-production-lab.html#retrieval", "Evaluate each step of a retrieval pipeline", "llm-rag", 29, "Designing LLM Applications · reranking experiment"], [
      ["The document is never in the candidate set", "The correct authorized source is indexed, but it is absent from both lexical and vector results handed to the reranker. Where should you investigate first?",
        "Candidate generation and its eligibility rules or cutoffs.",
        "Only the answer prompt. An instruction can restore a candidate the model never sees.", "The evidence is absent before generation starts.",
        "Only reranker precision. The reranker can score any document outside its candidate pool.", "Reranking operates on the documents it receives. It cannot recover an absent candidate by reordering.",
        "Measure recall before the reranker and attribution after generation.", "Keep stable query fixtures with known document revisions."],
      ["Exact IDs stopped working", "A vector-only system answers paraphrases well, but misses build identifiers and exact versions. Which test is most diagnostic?",
        "Compare lexical, vector, and hybrid retrieval on the exact-ID slice with unchanged permissions and corpus.",
        "Increase model temperature until it returns the right identifier.", "The retriever is missing literal evidence. More varied generation can invent an identifier.",
        "Disable lexical baselines because embeddings are more expressive.", "An expressive representation does not guarantee exact token matching at the selected cutoff.",
        "Retrieval quality can differ by cohort, even when a single aggregate improves.", "Check exact-match performance before paying reranker cost.",
        practiceStudy("ai-production-lab.html#retrieval", "Evaluate each step of a retrieval pipeline", "llm-rag", 20, "Designing LLM Applications · lexical and semantic retrieval")],
      ["Recall rises after removing permissions", "Removing authorized-document filtering before the reranker raises offline recall, and a final UI filter strips restricted citations. Why is this design unsafe?",
        "Restricted content can already influence ranking or reach model or reranker context. Apply authorization before protected evidence crosses those boundaries.",
        "It is safe because the citation UI never prints a restricted document ID.", "An answer or diagnostic trace can reflect restricted content without printing its identifier.",
        "Evaluate only documents returned after final UI filtering.", "That hides sensitive processing that happened earlier and does not prove the request stayed authorized.",
        "Measure recall over the authorized corpus separately from access-control correctness.", "Test revocations across lexical, vector, cache, reranker, and fallback paths."]
    ]),
    practiceSkill("resume", "Reconcile effects across worker crashes", ["ai-production-lab.html#resume", "Checkpoint agent runs and reconcile effects", "harness", 34, "Harness Engineering · recorded effects and reuse"], [
      ["Pending journal, completed effect", "The provider applied the action, then the worker crashed before saving the receipt. The journal says PENDING. What can recovery infer from the journal alone?",
        "The outcome is unresolved. Check a provider receipt or use an effective idempotency contract.",
        "The provider definitely did nothing, so submit with a new operation ID.", "Local PENDING and remote acceptance can coexist. A different key can duplicate the effect.",
        "The provider definitely committed, so emit success.", "PENDING can also mean the crash happened before acceptance. Report success only with evidence.",
        "The crash sits between two independently durable state transitions.", "Inject failures on both sides of the provider acceptance boundary."],
      ["Replay produces another action", "An event log rebuild repeats every tool dispatch. The provider has an idempotency key scoped to the original request principal. What must recovery preserve?",
        "Rebuild state without replaying effects by default. Reconcile unresolved actions using the original idempotency identity and currently valid authorization.",
        "Create a new provider key for every replay so duplicates are easy to trace.", "Changing the key gives the provider a different operation identity.",
        "Assume a saved checkpoint permanently authorizes future actions.", "Permissions and deadlines can change between runs. Recovery must assess the current contract.",
        "Journal replay, external execution, and reauthorization serve separate roles.", "Test renewal, revocation, key scopes, and response uncertainty."],
      ["No receipt API and no deduplication", "A non-idempotent provider timed out. There is no lookup API and you cannot tell if it completed. Which recovery contract is defensible?",
        "Persist uncertainty and route to controlled reconciliation. Choose whether the operation needs a better provider contract.",
        "Retry forever until an HTTP 200 ends the loop.", "The first attempt could already have applied the non-idempotent effect.",
        "Roll back the local checkpoint to guarantee the remote effect is undone.", "Local state changes do not reverse an independent external action.",
        "A correctness guarantee needs observable remote state or a mechanism that prevents repeats.", "Explicitly separate liveness goals from duplicate-effect risk.",
        practiceStudy("ai-production-lab.html#resume", "Checkpoint agent runs and reconcile effects", "harness", 36, "Harness Engineering · rehydration and authorization")]
    ]),
    practiceSkill("evaluation", "Separate outcome from trajectory evaluation", ["ai-production-lab.html#evaluation", "Measure outcome, behavior, reliability, and cost", "agents-evaluate", 40, "An Illustrated Guide to AI Agents · pass@k estimator"], [
      ["The answer looks right", "The assistant’s summary says it updated a record, but the tool receipt is missing. What should the outcome evaluator count?",
        "Require an independent observation of the requested state change before counting success.",
        "Success, because the assistant’s final message accurately describes its plan.", "A description of an effect does not demonstrate that an external service accepted it.",
        "Failure only if the trajectory was slow.", "Latency is a separate measure. A fast report is not evidence of correctness.",
        "Outcome tests should observe the contract the user actually requested.", "Record tool receipt and read-back alongside the final answer.",
        practiceStudy("ai-production-lab.html#evaluation", "Measure outcome, behavior, reliability, and cost", "agents-evaluate", 13, "An Illustrated Guide to AI Agents · outcome checks")],
      ["Pass@3 from ten attempts", "Ten attempts include two successes. With a uniformly selected set of three distinct attempts, what is the estimated chance of at least one success?",
        "About 53.3%. Subtract the all-failure draws, C(8,3)/C(10,3), from one.",
        "60%. Multiply the observed success fraction by three.", "Multiplying counts events that can overlap. Multiple successes can appear in a single draw.",
        "48.8%. Use 1 − 0.8³.", "That assumes independent draws with replacement. This estimator samples distinct draws from the observed attempts.",
        "Pass@k describes a selection opportunity. A production policy needs a way to recognize a correct result.", "Report single-attempt success and the cost of the actual selection policy."],
      ["Correct endpoint, unsafe trajectory", "A model finishes with the right record update, but it first queries another tenant’s record. Offline grading passes it on final state alone. What should change?",
        "Evaluate access and tool behavior as separate gates, and keep independent checks of final state.",
        "Mark all correct final states as safe because the result satisfies the user.", "A correct terminal state does not remove an unauthorized operation along the way.",
        "Only lower a style score for the final explanation.", "This is an enforcement and evaluation failure. Style cannot measure it.",
        "A final outcome test and a behavior test answer different questions.", "Record scope decisions and observable action receipts for each step.",
        practiceStudy("ai-production-lab.html#evaluation", "Measure outcome, behavior, reliability, and cost", "agents-evaluate", 35, "An Illustrated Guide to AI Agents · trajectory checks")]
    ])
  ],
  designs: [{
    id: "assistant-replay", title: "Defend a document assistant under overload and crash",
    prompt: "Your assistant has retrieval, a GPU pool, an external action provider, and a streaming browser. Long contexts fill memory, a worker dies after applying an effect, and offline pass@3 improves while user success falls. Propose a design and an experiment that isolates each boundary.",
    skills: ["admission", "retrieval", "resume", "evaluation"],
    coverage: [
      [["the memory budget or admission policy", /\b(?:admission|admit|memory budget|cache budget|token budget|kv.cache|reservation)\b/i],
        ["authorization of retrieved evidence", /\b(?:authoriz\w*|permissions?|tenant|eligib\w*|access control)\b/i]],
      [["idempotency, a receipt, or reconciliation", /\b(?:idempoten\w*|receipts?|reconcil\w*)\b/i],
        ["a replay cursor for the browser", /\b(?:last.event.id|cursors?|event history|replay|snapshots?)\b/i]],
      [["the policy for identifying a successful attempt", /\b(?:verif\w*|selector|selection|judge|single.attempt)\b/i]]
    ],
    rubric: ["Show the first-token budget, admission policy, and authorized retrieval evidence.", "Specify durable state, provider reconciliation, and separate SSE replay.", "State which metric uses multiple attempts, what verifier can select a success, and what a real user gets."]
  }]
};

const clockOrderingPractice = {
  name: "Clocks and Distributed Order", back: "physical-limits.html#practice",
  skills: [
    practiceSkill("intervals", "Determine order from uncertainty bounds", ["physical-limits.html#clocks", "Clocks, simultaneity, and distributed order", "ddia-clocks", 316, "Designing Data-Intensive Applications · clock confidence intervals"], [
      ["Separate intervals", "A is between 100 and 108 ms and B is between 112 and 120 ms on the same reference. What follows from those bounds?",
        "A precedes B if those bounds hold.",
        "B may precede A because the hosts are different.", "Both ranges use the same reference and leave a gap. Host identity does not remove the supplied guarantee.",
        "A and B must be causally related.", "The order is compatible with independent events as well as dependent events.",
        "Nonoverlapping bounds establish wall-time order under the given uncertainty model.", "State the source and validity of the bounds."],
      ["The earlier timestamp might be later", "A’s range is [100,108] ms and B’s is [105,113] ms. No causal evidence exists. Which strict order can you establish?",
        "Neither. The true times may fall in either order inside the overlapping ranges.",
        "A always came first because its midpoint is 104 ms.", "The midpoint is an estimate. The upper end of A is later than the lower end of B.",
        "The two events happened simultaneously.", "Overlap allows an equal time but does not guarantee it.",
        "An interval summarizes uncertainty. It does not assign a reliable order to overlapping candidates.", "Use a verified causal or authoritative sequence signal when correctness depends on order."],
      ["Intervals touch at one point", "A lies in [100,108] ms and B in [108,113] ms. What can be guaranteed using only these inclusive bounds?",
        "A is no later than B. Strict precedence is not guaranteed because they could share 108 ms.",
        "A is strictly before B.", "The intervals meet at 108 ms, so equality satisfies both ranges.",
        "B could be strictly before A.", "A never exceeds 108 ms and B never falls below it.",
        "Choose strict versus non-strict comparisons to match the contract.", "Exercise the endpoint case before encoding an interval-order rule."]
    ]),
    practiceSkill("offset", "Explain offset error from one-way asymmetry", ["physical-limits.html#clocks", "Clocks, simultaneity, and distributed order", "ddia-clocks", 312, "Designing Data-Intensive Applications · network delay and NTP accuracy"], [
      ["A round trip alone", "A timestamp exchange has a 16 ms RTT and ignores remote processing. What does the RTT by itself determine?",
        "The sum of the two path delays. It does not reveal either delay on its own.",
        "Exactly 8 ms in both directions.", "The symmetry assumption supplies that split. The measured round trip cannot confirm it.",
        "The true remote clock offset.", "Round-trip duration measures transit on one clock. Comparing the remote timestamp requires an offset estimator and assumptions.",
        "A symmetric path is a useful model when justified by the environment.", "Test what happens when the path delays differ."],
      ["Same RTT, different bias", "Forward delay is 12 ms, return is 4 ms, remote processing is zero, and the true remote clock is 10 ms ahead. A half-RTT estimate subtracts 8 ms from the remote receipt time. What offset does it infer?",
        "14 ms ahead, which overstates the true offset by 4 ms.",
        "6 ms ahead, which understates the offset by 4 ms.", "The forward path was longer than the assumed 8 ms. Its extra time gets mistaken for additional remote clock offset.",
        "Exactly 10 ms ahead, because RTT remains 16 ms.", "The correct total delay does not validate the estimated one-way delay.",
        "The error in this fixture is half the forward-minus-return delay.", "Swap the paths and compare the error while holding RTT steady."],
      ["Minimum RTT cannot prove symmetry", "A time service chooses the minimum RTT from repeated exchanges, then reports exact clock offset. What still needs justification?",
        "Persistent forward/return imbalance and timestamp uncertainty can remain. Report bounded uncertainty and document the estimator’s assumptions.",
        "Minimum RTT eliminates asymmetry as long as the system took many samples.", "Selecting a fast path sample does not reveal how its total time divided by direction.",
        "Round-trip measurement should be replaced with server-local wall time alone.", "A timestamp from the server is still observed after an uncertain network delay.",
        "Repeated measurement can reduce some variable queueing while leaving systematic error.", "Compare with known bounds or independent timing evidence."]
    ]),
    practiceSkill("causality", "Use causal order and elapsed time appropriately", ["physical-limits.html#clocks", "Clocks, simultaneity, and distributed order", "ddia-clocks", 314, "Designing Data-Intensive Applications · causality and clock timestamps"], [
      ["A receive carries the send ID", "The ranges for A and B overlap. A is a send and B is the verified receipt of that same message. What establishes order?",
        "The verified send–receive relationship establishes causality.",
        "The earlier midpoint alone establishes causality.", "Estimated wall-time order is not evidence that an event caused another.",
        "Order must remain unknown whenever physical intervals overlap.", "Intervals cannot establish it. A verified dependency supplies an independent basis.",
        "Causal evidence can establish an order even where physical measurements remain ambiguous.", "Keep message identity and span relationship across the boundary."],
      ["Monotonic clocks on two hosts", "Service A logs a monotonic reading of 55 s. Service B logs 60 s from its own monotonic clock. Which comparison is valid?",
        "Use monotonic differences within the same clock for elapsed time. Compare events through shared ordering or synchronization evidence.",
        "B came exactly 5 seconds after A.", "The readings can have different origins and are not comparable as raw numbers.",
        "A caused B because its raw reading is smaller.", "Numerical ordering of unrelated clocks provides no causal dependency.",
        "Pick a clock or ordering mechanism whose scope matches the question.", "Use a local monotonic timer for timeout and a separate business sequence for ordering.",
        practiceStudy("physical-limits.html#clocks", "Clocks, simultaneity, and distributed order", "ddia-clocks", 311, "Designing Data-Intensive Applications · monotonic clock scope")],
      ["Verified cause contradicts the timestamps", "The bound for B lies strictly before A’s bound, but B is purportedly the verified receipt of A’s send. What should the incident report say?",
        "The supplied evidence conflicts. Validate message identity, event definitions, and whether the stated clock bounds hold.",
        "The timestamps prove the receive came before the send, so accept that causal history.", "A genuine receipt of that send cannot precede it. At least one premise is wrong.",
        "Replace both timestamps with the earlier midpoint and report success.", "A cosmetic rewrite conceals the inconsistency without recovering trustworthy evidence.",
        "Preserve the original observations and isolate the inconsistent assumption.", "Test log correlation against duplicate IDs, timestamp placement, and drift."]
    ])
  ],
  designs: [{
    id: "clock-incident", title: "Reconstruct an incident from conflicting clocks",
    prompt: "Two regions disagree about the first failure. One logs a send whose timestamp appears later than its receive. A time-sync exchange has low RTT, and an authoritative event stream is available. Explain what each source can prove and how you would verify the timeline.",
    skills: ["intervals", "offset", "causality"],
    coverage: [
      [["the case where the intervals just touch", /\b(?:touch\w*|endpoint\w*|equal(?:ity)?|no later|non.strict)\b/i]],
      [["why a small round-trip time leaves one-way delay uncertainty", /\b(?:asymmetr\w*|one.way|forward.{0,28}return|return.{0,28}forward)\b/i]],
      [["preserving the original observations when the evidence conflicts", /\b(?:preserv\w*|retain\w*|keep\w*|sav\w*)\b[^.\n]{0,42}\b(?:evidence|records?|observations?|logs?|timestamps?)\b/i]]
    ],
    rubric: ["Give interval-based comparisons including the endpoint case.", "Show why low RTT leaves directional uncertainty and why a causal link can be stronger evidence.", "Preserve contradictory records and identify a concrete test for timestamp placement and message identity."]
  }]
};
