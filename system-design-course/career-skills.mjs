export const careerSkills = [
  ["dsl", "Domain-specific languages and deterministic execution", /\b(?:dsls?|domain.specific languages?|parser generator|compiler toolchain)\b/i, "compilers-and-graphs.html#front-end",
    "Take a small DSL from tokens to an executable plan. Show where validation runs, how errors are reported, and how to make repeated execution deterministic."],
  ["transformer", "Transformer internals and causal attention", /\b(?:transformers?|attention mechanisms?|multi.head attention|causal attention)\b/i, "ai-production-lab.html#attention",
    "A decoder’s earlier-position logits change when only a later token changes. Explain the attention calculation, isolate the suspected mask defect, and design a regression test."],
  ["retrieval", "Semantic retrieval and vector databases", /\b(?:semantic search|vector (?:dbs?|databases?)|rag|retrieval.augmented|embedding models?)\b/i, "ai-production-lab.html#retrieval",
    "Build an evaluation that separates retrieval recall, ranking quality, and answer faithfulness. State what would justify replacing the vector index."],
  ["agents", "Stateful agents and reliable execution", /\b(?:(?:planning|stateful|llm|ai) agents?|agentic workflows?|tool.calling|agent orchestration)\b/i, "ai-production-lab.html#resume",
    "Design an agent checkpoint scheme that recovers after a tool action times out. Explain how to detect committed effects and avoid running the same effect twice."],
  ["graph", "Graph reasoning for GNN and topological work", /\b(?:gnns?|gat|graph neural networks?|topological data analysis|algebraic topology|topological features?)\b/i, "compilers-and-graphs.html#traversal",
    "Distinguish local neighborhood aggregation from a global topological feature. Define a graph split and a simple graph baseline that could falsify your improvement claim."],
  ["performance", "Performance testing and diagnosis", /\b(?:performance testing|performance frameworks?|profiling|load testing|benchmarking)\b/i, "performance-diagnosis.html#pools",
    "Design a load test that separates queueing delay, service time, and coordinated omission. Explain what observation would rule out a thread-pool bottleneck."],
  ["reliability-testing", "Visual and automated regression testing", /\b(?:visual regression|automated ui testing|regression automation|test automation|selenium|playwright)\b/i, "production-design.html#deployment",
    "Design a reproducible regression gate for a web release. Separate visual baselines from functional contracts and specify how to handle nondeterminism and flaky results."],
  ["pipelines", "Data pipelines and replay", /\b(?:data pipelines?|data ingestion|etl|elt|cdc|data engineering)\b/i, "production-design.html#data-pipelines",
    "Design a pipeline that can replay historical input without duplicate outputs. Specify the clock, watermark or ordering assumptions, and the evidence that a backfill is correct."],
  ["sports-analytics", "Cricket and sports analytics evaluation", /\b(?:cricket|sports analytics|sports data)\b/i, "engineering-math.html#statistics",
    "Design a cricket outcome evaluation where each prediction uses only information available at that delivery. Define the split by match and an appropriate calibration measure."],
  ["java", "Java and the JVM", /\b(?:java|jvm|jdk|kotlin|servlets?|j2ee)\b/i, "runtime-networking.html#compilers",
    "Explain the JVM execution and memory path for a service that stalls only after warming up. State what data would identify the cause."],
  ["spring", "Spring and enterprise Java", /\b(?:spring(?: boot| mvc| framework)?|struts|java ee|j2ee|jakarta|ejb|servlets?)\b/i, "frameworks-persistence.html#frameworks",
    "Defend a migration plan for a Java service whose retry behavior, transactions, and request context must survive the migration."],
  ["persistence", "Persistence and transactions", /\b(?:jpa|hibernate|jdbc|orm|transactions?|pl\/sql|sql|oracle database|mysql|postgresql)\b/i, "frameworks-persistence.html#persistence",
    "Design a transaction boundary for two concurrent updates. Use a query trace to show where ORM behavior can break latency or consistency."],
  ["oracle-platform", "Enterprise planning platform architecture", /\b(?:hyperion|essbase|epm|epbcs|enterprise performance management)\b/i, "production-design.html#boundaries",
    "Draw a planning system’s service and data boundaries. Explain authorization, job idempotency, and how you would diagnose a slow bulk operation."],
  ["backend", "Backend architecture and API design", /\b(?:microservices?|back[ -]?end|system design|architect(?:ure|ural)?|distributed systems?|api design|rest(?:ful)?|web services?|saas)\b/i, "production-design.html#boundaries",
    "Design an API for a long-running job. State its idempotency, state transitions, failure model, and how clients learn the result."],
  ["networking", "HTTP, TCP, and service networking", /\b(?:http|https|api gateway|tcp|tls|load balanc(?:er|ing)|networking|web services?)\b/i, "runtime-networking.html#tcp",
    "Trace a timed-out request through DNS, TLS, the proxy, and the backend. Explain which requests can be retried safely."],
  ["web", "Web applications and live browser updates", /\b(?:javascript|typescript|redux|react|angular|front[ -]?end|websocket|server.sent events|sse)\b/i, "sse-websocket.html#replay",
    "Design recovery for an active browser view after a server restart. Explain what the cursor can recover and when a snapshot is needed."],
  ["cloud", "Cloud deployment and service operations", /\b(?:cloud|saas|kubernetes|docker|oci|aws|azure|ci\/cd|devops|site reliability|observability|monitoring)\b/i, "performance-diagnosis.html#pools",
    "An API’s p99 triples after a rollout with steady throughput. Propose measurements, a rollback trigger, and a failure-isolation experiment."],
  ["architecture-leadership", "Technical design leadership", /\b(?:lead(?:ing|ership)?|principal|staff engineer|mentoring|stakeholders?|technical strategy|senior engineer)\b/i, "production-design.html#boundaries",
    "Walk through a design decision you owned. Compare two alternatives, name the constraint that decided it, and specify how you measured the outcome."],
  ["kafka", "Kafka and streaming systems", /\b(?:kafka|event streaming|stream processing|event sourcing|flink)\b/i, "kafka-05-section-1",
    "Trace a consumer crash between an external write and its offset commit. State the replay and deduplication requirements."],
  ["redis", "Redis and distributed caching", /\b(?:redis|memcached|distributed cache|cache aside|caching)\b/i, "redis-02-section-1",
    "Draw a cache-aside read and write under concurrency. Explain the stale-value window and prove that your mitigation fits the consistency contract."],
  ["messaging", "Messaging and reliable delivery", /\b(?:rabbitmq|jms|message brokers?|message queues?|asynchronous messaging|pub[ /-]?sub)\b/i, "technology-choices.html#work",
    "A worker crashes after a side effect but before acknowledging a message. Explain redelivery and how to prevent a duplicate side effect."],
  ["python", "Python and language tradeoffs", /\b(?:python|pandas|numpy|fastapi|django|flask)\b/i, "runtime-networking.html#languages",
    "Compare language and concurrency choices for an I/O-bound job and a CPU-bound job. Propose benchmarks that separate the effects."],
  ["statistics", "Statistics and measurement", /\b(?:statistics|statistical|analytics|data science|feature engineering|a\/b test(?:ing)?)\b/i, "engineering-math.html#statistics",
    "Design an experiment comparing latency distributions. State the sampling unit and explain how you would detect a real p99 regression."],
  ["ml", "Machine learning and evaluating models", /\b(?:machine learning|aiml|ai\/ml|deep learning|neural networks?|scikit.learn|pytorch|tensorflow|reinforcement learning|predictive modeling)\b/i, "ai-production-lab.html#evaluation",
    "Design an evaluation that detects leakage and performance regressions. State the split unit, baseline, and one failure-focused slice."],
  ["llm", "LLMs, retrieval, and agent reliability", /\b(?:generative ai|genai|llms?|large language models?|rag|langchain|ai agents?|prompt engineering)\b/i, "ai-production-lab.html#retrieval",
    "Separate retrieval errors from answer-generation errors. Specify faithfulness evidence, a measurable baseline, and a test for unsupported answers."]
];

const normalized = href => href.replace(/^\/+/, "").replace(/^#/, "index.html#");

export function buildCareerPlan(profile, journal, registry) {
  const goal = profile.goal || "";
  return careerSkills.flatMap(([id, title, pattern, contextId, diagnostic]) => {
    const resumeSignal = pattern.exec(profile.resume)?.[0] || "";
    const claimed = Boolean(resumeSignal);
    const goalMatch = pattern.test(goal);
    const context = registry.contexts.get(contextId);
    if ((!claimed && !goalMatch) || !context) return [];
    const links = context.references;
    const places = new Set(links.map(ref => normalized(ref.lesson.href)));
    const evidence = Object.entries(journal?.topics || {}).filter(([key, topic]) =>
      key === "career:" + id || (!key.startsWith("career:") && (key === "tutor:" + contextId ||
        (typeof topic.lesson === "string" && places.has(normalized(topic.lesson))))));
    const attempts = evidence.reduce((sum, [, topic]) => sum + (topic.attempts || 0), 0);
    const gaps = evidence.filter(([, topic]) => topic.misses > 0 && !topic.streak).length;
    return [{ id, title, context: contextId, diagnostic, resumeSignal, claimed, goalMatch, attempts, gaps, references: links }];
  }).sort((a, b) => Number(b.gaps > 0) - Number(a.gaps > 0) || Number(b.goalMatch) - Number(a.goalMatch) || a.attempts - b.attempts);
}
